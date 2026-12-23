import { PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer, type Texture } from 'three'
import { Card, disposeTree, CARD_HEIGHT, CARD_WIDTH, LAYER, type CardText } from './card'
import { EYE, FOV, fanFor, placeFor, VIEW_HEIGHT, type Fan } from './fan'
import { breathe, damp, prefersStill, Ticker } from './support'
import { freeTexture, loadTexture } from './textures'

export interface HandCard extends CardText {
  slug: string
}

interface Options {
  cards: HandCard[]
  active: number
  onActive: (index: number) => void
  onOpen: (index: number) => void
  /** This device cannot keep up: go back to the pictures. */
  onSlow: () => void
}

interface Slot {
  card: Card
  scene: Scene
  pop: number
  x: number
}

/** Sharpness steps. A device that cannot keep up goes down one step at a time. */
const SHARPNESS = [1.75, 1.25, 1]

/** A fanned hand of project cards. Point at one and it steps forward. */
export class Hand {
  private readonly renderer: WebGLRenderer
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 60)
  private readonly slots: Slot[] = []
  private readonly clock = new Ticker()
  private readonly still = prefersStill()
  private readonly observers: { disconnect: () => void }[] = []
  private readonly abort = new AbortController()
  private readonly pointer = { x: 0, y: 0 }
  private readonly look = { x: 0, y: 0 }
  private active: number
  private fan: Fan = { spacing: 1.5, compact: false }
  private shine: Texture[] = []
  private sharpness = 0
  private watched = { frames: 0, time: 0 }
  private ready = false
  private visible = true
  private time = 3
  private frame = 0
  /** Scroll progress of the hero, 0 to 1. Set from outside. */
  scroll = 0

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly options: Options,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' })
    this.renderer.autoClear = false

    // Asking for shader errors makes the browser wait for the graphics card.
    this.renderer.debug.checkShaderErrors = import.meta.env.DEV
    this.active = options.active

    const { signal } = this.abort
    canvas.addEventListener('pointermove', this.onMove, { signal })
    canvas.addEventListener('pointerdown', this.onDown, { signal })
    canvas.addEventListener('pointerup', this.onUp, { signal })
    canvas.addEventListener('pointercancel', () => (this.drag = undefined), { signal })
    canvas.addEventListener('pointerleave', () => {
      this.pointer.x = 0
      this.pointer.y = 0
    }, { signal })

    const resize = new ResizeObserver(() => this.resize())
    resize.observe(canvas)
    const seen = new IntersectionObserver(([entry]) => {
      this.visible = entry?.isIntersecting ?? true
      if (this.visible) this.start()
    })
    seen.observe(canvas)
    this.observers.push(resize, seen)
    document.addEventListener('visibilitychange', () => this.start(), { signal })
  }

  /**
   * Builds the hand in small steps and lets the page breathe in between.
   * The first picture is on the canvas when this resolves.
   */
  static async create(canvas: HTMLCanvasElement, options: Options, gone: () => boolean): Promise<Hand | undefined> {
    const hand = new Hand(canvas, options)
    try {
      for (const step of hand.steps()) {
        await breathe()
        if (gone()) break
        await step()
      }
      await breathe()
      if (!gone()) {
        hand.begin()
        return hand
      }
    } catch (error) {
      hand.destroy()
      throw error
    }
    hand.destroy()
    return undefined
  }

  /** One card seen straight on, without a shadow. For scripts/hand-sprites.mjs. */
  static async portrait(canvas: HTMLCanvasElement, cards: HandCard[]): Promise<Hand> {
    const hand = new Hand(canvas, { cards, active: -1, onActive: () => {}, onOpen: () => {}, onSlow: () => {} })
    for (const step of hand.steps()) await step()
    hand.ready = true
    hand.resize()
    hand.ready = false
    cancelAnimationFrame(hand.frame)
    const { card } = hand.slots[0]!
    card.root.position.set(0, 0, 0)
    card.root.rotation.set(0, 0, 0)
    card.root.children[0]!.visible = false
    hand.slots[0]!.x = 0
    hand.draw()
    // A copy of the very first frame has no transparency.
    await breathe()
    hand.draw()
    return hand
  }

  private *steps(): Generator<() => unknown> {
    const { renderer, options, slots } = this
    const base = `${import.meta.env.BASE_URL}art/shine-`
    yield async () => {
      this.shine = await Promise.all([loadTexture(`${base}metal.webp`), loadTexture(`${base}glass.webp`)])
      for (const texture of this.shine) texture.colorSpace = SRGBColorSpace
    }
    for (const data of options.cards) {
      let textures: Texture[] = []
      yield async () => {
        const card = new Card(data.slug, data, { metal: this.shine[0]!, glass: this.shine[1]! })
        const scene = new Scene()
        scene.add(card.root)
        slots.push({ card, scene, pop: 0, x: 0 })
        textures = await card.load()
      }
      for (let i = 0; i < 4; i++) yield () => renderer.initTexture(textures[i]!)
      // Every card uses the same shaders, so only the first one takes time.
      yield () => renderer.compileAsync(slots[slots.length - 1]!.scene, this.camera)
    }
  }

  private begin(): void {
    this.ready = true
    this.resize()
    this.layout(10)
    // The subjects step forward after the pictures have been swapped.
    if (!this.still) this.slots.forEach((slot) => (slot.pop = 0))
    this.draw()
    this.start()
  }

  setActive(index: number): void {
    this.active = index
    if (this.still) this.layout(10)
    this.start()
  }

  setText(cards: CardText[]): void {
    cards.forEach((text, i) => this.slots[i]?.card.setText(text))
    if (this.still) this.start()
  }

  destroy(): void {
    cancelAnimationFrame(this.frame)
    this.abort.abort()
    this.observers.forEach((observer) => observer.disconnect())
    this.slots.forEach(({ card, scene }) => {
      card.dispose()
      disposeTree(scene)
    })
    this.shine.forEach(freeTexture)
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }

  /* Input ------------------------------------------------------------ */

  private drag?: { id: number; x: number; from: number; moved: boolean }

  private toWorld(event: PointerEvent): { x: number; y: number } {
    const box = this.canvas.getBoundingClientRect()
    const height = VIEW_HEIGHT
    return {
      x: ((event.clientX - box.left) / box.width - 0.5) * height * this.camera.aspect,
      y: (0.5 - (event.clientY - box.top) / box.height) * height,
    }
  }

  /** The card under a point; the raised one keeps a little extra reach. */
  private hit(event: PointerEvent): number {
    const point = this.toWorld(event)
    let best = -1
    let bestDistance = CARD_WIDTH / 2 + 0.05
    this.slots.forEach((slot, i) => {
      const distance = Math.abs(slot.x - point.x) - (i === this.active ? 0.3 : 0)
      if (distance < bestDistance && Math.abs(point.y - slot.card.root.position.y) < CARD_HEIGHT / 2 + 0.1) {
        best = i
        bestDistance = distance
      }
    })
    return best
  }

  private readonly onMove = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse' && !this.fan.compact) {
      const box = this.canvas.getBoundingClientRect()
      this.pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1
      this.pointer.y = ((event.clientY - box.top) / box.height) * 2 - 1
    }
    if (this.drag && this.fan.compact) {
      const dx = event.clientX - this.drag.x
      if (Math.abs(dx) > 8) this.drag.moved = true
      if (this.drag.moved) {
        const next = Math.round(this.drag.from - dx / 90)
        this.pick(Math.min(Math.max(next, 0), this.slots.length - 1))
      }
      return
    }
    if (event.pointerType !== 'mouse') return
    const index = this.hit(event)
    this.canvas.style.cursor = index >= 0 ? 'pointer' : ''
    if (index >= 0) this.pick(index)
  }

  private readonly onDown = (event: PointerEvent): void => {
    this.drag = { id: event.pointerId, x: event.clientX, from: this.active, moved: false }
  }

  private readonly onUp = (event: PointerEvent): void => {
    const drag = this.drag
    this.drag = undefined
    if (!drag || drag.moved || drag.id !== event.pointerId || event.button !== 0) return
    const index = this.hit(event)
    if (index < 0) return
    // On touch the first tap picks a card, the second one opens it.
    if (index === drag.from || event.pointerType === 'mouse') this.options.onOpen(index)
    else this.pick(index)
  }

  private pick(index: number): void {
    if (index === this.active) return
    this.setActive(index)
    this.options.onActive(index)
  }

  /* Layout and drawing ----------------------------------------------- */

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas
    if (!width || !height || !this.ready) return
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, SHARPNESS[this.sharpness]!))
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height

    this.camera.position.z = EYE
    this.fan = fanFor(this.camera.aspect, this.slots.length)
    this.camera.updateProjectionMatrix()
    if (this.still) this.layout(10)
    this.start()
  }

  private layout(dt: number): void {
    this.slots.forEach((slot, i) => {
      const { root } = slot.card
      const picked = i === this.active
      const place = placeFor(i, this.active, this.slots.length, this.fan, this.scroll)
      slot.pop = damp(slot.pop, picked ? 1 : 0, 7, dt)
      const turn = place.turn + this.look.x * (picked ? 0.3 : 0.12)
      root.position.x = damp(root.position.x, place.x, 9, dt)
      root.position.y = damp(root.position.y, place.y, 9, dt)
      root.position.z = damp(root.position.z, place.z, 9, dt)
      root.rotation.x = damp(root.rotation.x, this.look.y * (picked ? 0.2 : 0.08) - this.scroll * 0.5, 9, dt)
      root.rotation.y = damp(root.rotation.y, turn, 9, dt)
      root.rotation.z = damp(root.rotation.z, place.tilt, 9, dt)
      slot.x = root.position.x
    })
  }

  private start(): void {
    if (this.frame || !this.ready || !this.visible || document.hidden) return
    this.clock.getDelta()
    this.watched = { frames: -5, time: 0 }
    this.frame = requestAnimationFrame(this.tick)
  }

  private readonly tick = (): void => {
    this.frame = 0
    const passed = this.clock.getDelta()
    const dt = Math.min(passed, 0.05)
    if (!this.still) {
      this.time += dt
      this.look.x = damp(this.look.x, this.pointer.x, 5, dt)
      this.look.y = damp(this.look.y, this.pointer.y, 5, dt)
      this.layout(dt)
    }
    this.draw()
    // With reduced motion the hand is redrawn only when something changes.
    if (!this.still && this.keepsUp(passed)) this.queue()
  }

  /** Lowers the sharpness when frames take too long, and gives up below 25 per second. */
  private keepsUp(passed: number): boolean {
    const { watched } = this
    watched.frames++
    // One long pause is the page doing something else, not a slow device.
    if (watched.frames > 0) watched.time += Math.min(passed, 0.1)
    const average = watched.time / watched.frames
    // Far too slow is clear after a few frames; anything else gets a fair test.
    if (watched.frames === 6 && average > 0.08) {
      this.options.onSlow()
      return false
    }
    if (watched.frames < 30) return true
    this.watched = { frames: 0, time: 0 }
    if (average < 0.024) return true
    if (this.sharpness < SHARPNESS.length - 1) {
      this.sharpness++
      this.resize()
    } else if (average > 0.04) {
      this.options.onSlow()
      return false
    }
    return true
  }

  private queue(): void {
    if (this.visible && !document.hidden) this.frame = requestAnimationFrame(this.tick)
  }

  private draw(): void {
    const { renderer, camera } = this
    camera.position.x = this.look.x * 0.35
    camera.position.y = -this.look.y * 0.2
    camera.lookAt(0, 0, 0)
    renderer.clear()

    const order = this.slots
      .map((slot, i) => ({ slot, i, away: Math.abs(i - this.active) }))
      .sort((a, b) => b.away - a.away || a.i - b.i)

    for (const { slot, i } of order) {
      const { card, scene } = slot
      if (Math.abs(slot.x) > 1.9 * camera.aspect + CARD_WIDTH) continue
      card.update(this.time + i * 1.7, slot.pop, {
        x: card.root.rotation.y * 0.9 + (camera.position.x - slot.x) * 0.05,
        y: card.root.rotation.x + camera.position.y * 0.1,
      })

      scene.updateMatrixWorld()

      renderer.clearDepth()
      renderer.clearStencil()
      camera.layers.set(LAYER.shadow)
      camera.layers.enable(LAYER.mask)
      renderer.render(scene, camera)
      camera.layers.set(LAYER.world)
      renderer.render(scene, camera)
      camera.layers.set(LAYER.frame)
      renderer.render(scene, camera)
      if (slot.pop > 0.02) {
        camera.layers.set(LAYER.hero)
        renderer.render(scene, camera)
      }
    }
  }
}
