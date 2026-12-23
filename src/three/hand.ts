import { NeutralToneMapping, DirectionalLight, HemisphereLight, PerspectiveCamera, PMREMGenerator, Scene, Vector3, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { gsap } from 'gsap'
import { Card, disposeTree, CARD_HEIGHT, CARD_WIDTH, LAYER, type CardText } from './card'
import { damp, prefersStill, Ticker } from './support'

export interface HandCard extends CardText {
  slug: string
}

interface Options {
  cards: HandCard[]
  active: number
  onActive: (index: number) => void
  onOpen: (index: number) => void
  /** The art could not be loaded: show the flat cards instead. */
  onFail: () => void
}

interface Slot {
  card: Card
  scene: Scene
  /** 0 = still in the deck, 1 = dealt. */
  deal: number
  pop: number
  x: number
}

const FOV = 27

/** A fanned hand of project cards. Point at one and it steps forward. */
export class Hand {
  private readonly renderer: WebGLRenderer
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 60)
  private readonly slots: Slot[]
  private readonly clock = new Ticker()
  private readonly still = prefersStill()
  private readonly observers: { disconnect: () => void }[] = []
  private readonly abort = new AbortController()
  private readonly pointer = { x: 0, y: 0 }
  private readonly look = { x: 0, y: 0 }
  private active: number
  /** Which card sits in the middle. Follows `active` only when space is tight. */
  private centre: number
  private spacing = 1.5
  private compact = false
  private visible = true
  private time = 3
  private frame = 0
  private timeline?: gsap.core.Timeline
  /** Scroll progress of the hero, 0 to 1. Set from outside. */
  scroll = 0

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly options: Options,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' })
    this.renderer.autoClear = false
    this.renderer.toneMapping = NeutralToneMapping
    this.renderer.toneMappingExposure = 1.05

    const pmrem = new PMREMGenerator(this.renderer)
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()

    this.active = options.active
    this.centre = (options.cards.length - 1) / 2
    this.slots = options.cards.map((data) => {
      const card = new Card(data.slug, data, () => this.start(), options.onFail)
      const scene = new Scene()
      scene.environment = environment
      scene.environmentIntensity = 0.5
      const sky = new HemisphereLight('#ffffff', '#3b5560', 1.3)
      const sun = new DirectionalLight('#fff6e6', 2.4)
      sun.position.set(-2.5, 4, 6)
      scene.add(sky, sun, card.root)
      scene.traverse((object) => {
        if ('isLight' in object) object.layers.enableAll()
      })
      return { card, scene, deal: this.still ? 1 : 0, pop: 0, x: 0 }
    })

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
    this.resize()
    this.settle()
    this.start()
  }

  /** Deals the cards one after another. */
  deal(): void {
    if (this.still) return
    this.timeline = gsap.timeline()
    const middle = this.active
    this.slots.forEach((slot, i) => {
      this.timeline!.to(slot, { deal: 1, duration: 1.15, ease: 'expo.out' }, Math.abs(i - middle) * 0.09)
    })
  }

  setActive(index: number): void {
    this.active = index
    if (this.compact) this.centre = index
    if (this.still) this.settle()
    this.start()
  }

  setText(cards: CardText[]): void {
    cards.forEach((text, i) => this.slots[i]?.card.setText(text))
    if (this.still) this.start()
  }

  destroy(): void {
    cancelAnimationFrame(this.frame)
    this.timeline?.kill()
    this.abort.abort()
    this.observers.forEach((observer) => observer.disconnect())
    this.slots.forEach(({ card, scene }) => {
      card.dispose()
      disposeTree(scene)
    })
    this.slots[0]?.scene.environment?.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }

  /* Input ------------------------------------------------------------ */

  private drag?: { id: number; x: number; from: number; moved: boolean }

  private toWorld(event: PointerEvent): { x: number; y: number } {
    const box = this.canvas.getBoundingClientRect()
    const height = 2 * Math.tan((FOV * Math.PI) / 360) * this.camera.position.z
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
    if (event.pointerType === 'mouse' && !this.compact) {
      const box = this.canvas.getBoundingClientRect()
      this.pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1
      this.pointer.y = ((event.clientY - box.top) / box.height) * 2 - 1
    }
    if (this.drag && this.compact) {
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
    if (!width || !height) return
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, width < 700 ? 2 : 1.75))
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height

    const visibleHeight = 4.02
    this.camera.position.z = visibleHeight / 2 / Math.tan((FOV * Math.PI) / 360)
    const visibleWidth = visibleHeight * this.camera.aspect
    const count = this.slots.length
    this.spacing = Math.min((visibleWidth - CARD_WIDTH - 1.2) / (count - 1), 1.72)
    this.compact = this.spacing < 0.82
    if (this.compact) this.spacing = 1.62
    this.centre = this.compact ? this.active : (count - 1) / 2
    this.camera.updateProjectionMatrix()
    if (this.still) this.settle()
    this.start()
  }

  /** Jumps every card to its place, for the first frame and reduced motion. */
  private settle(): void {
    this.layout(10)
  }

  private layout(dt: number): void {
    const target = new Vector3()
    this.slots.forEach((slot, i) => {
      const { root } = slot.card
      const offset = i - this.centre
      const away = i - this.active
      const picked = away === 0
      slot.pop = damp(slot.pop, picked ? 1 : 0, 7, dt)
      const spread = picked ? 0 : Math.sign(away) * (this.compact ? 0.26 : 0.34) * Math.exp(-Math.abs(away) * 0.35)
      const fan = 1 + this.scroll * 0.25
      target.set(
        (offset * this.spacing + spread) * fan,
        -0.1 - offset * offset * (this.compact ? 0.05 : 0.038) + (picked ? 0.14 : 0),
        picked ? 0.45 : -Math.abs(away) * 0.12,
      )
      const tilt = picked ? 0 : -offset * 0.05
      const turn = picked ? this.look.x * 0.3 : this.look.x * 0.12 - Math.sign(away) * 0.13
      root.position.x = damp(root.position.x, target.x, 9, dt)
      root.position.y = damp(root.position.y, target.y, 9, dt)
      root.position.z = damp(root.position.z, target.z, 9, dt)
      root.rotation.x = damp(root.rotation.x, this.look.y * (picked ? 0.2 : 0.08) - this.scroll * 0.5, 9, dt)
      root.rotation.y = damp(root.rotation.y, turn, 9, dt)
      root.rotation.z = damp(root.rotation.z, tilt, 9, dt)
      slot.x = root.position.x
    })
  }

  private start(): void {
    if (this.frame || !this.visible || document.hidden) return
    this.clock.getDelta()
    this.frame = requestAnimationFrame(this.tick)
  }

  private readonly tick = (): void => {
    this.frame = 0
    const dt = Math.min(this.clock.getDelta(), 0.05)
    if (!this.still) {
      this.time += dt
      this.look.x = damp(this.look.x, this.pointer.x, 5, dt)
      this.look.y = damp(this.look.y, this.pointer.y, 5, dt)
      this.layout(dt)
    }
    this.draw()
    // With reduced motion the hand is redrawn only when something changes.
    if (!this.still) this.queue()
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
      const hidden = 1 - slot.deal
      if (hidden > 0.999) continue
      if (Math.abs(slot.x) > 1.9 * camera.aspect + CARD_WIDTH) continue
      card.update(this.time + i * 1.7, slot.pop, {
        x: card.root.rotation.y * 0.9 + (camera.position.x - slot.x) * 0.05,
        y: card.root.rotation.x + camera.position.y * 0.1,
      })

      // Cards fly in from below and turn into place while they are dealt.
      const { position, rotation } = card.root
      const rest = { y: position.y, z: position.z, ry: rotation.y, rz: rotation.z }
      position.y -= hidden * 4.6
      position.z += hidden * 1.5
      rotation.y += hidden * 2.2
      rotation.z += hidden * 0.7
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

      position.y = rest.y
      position.z = rest.z
      rotation.y = rest.ry
      rotation.z = rest.rz
    }
  }
}
