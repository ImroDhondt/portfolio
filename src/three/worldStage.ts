import {  DirectionalLight, HemisphereLight, NeutralToneMapping, PerspectiveCamera, PMREMGenerator, Scene, type Texture, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { buildWorld, disposeTree, type World } from './worlds'
import { damp, prefersStill, Ticker } from './support'

/**
 * Draws project worlds into ordinary 2D canvases.
 *
 * Browsers only allow a handful of WebGL contexts, and a page can show seven
 * worlds. So there is one hidden renderer that visits every visible view in
 * turn and copies the result over.
 */
const FOV = 30

interface View {
  canvas: HTMLCanvasElement
  context: CanvasRenderingContext2D
  scene: Scene
  world: World
  visible: boolean
  hovered: boolean
  energy: number
  look: { x: number; y: number; toX: number; toY: number }
  dirty: boolean
  offset: number
}

export interface WorldHandle {
  hover: (value: boolean) => void
  look: (x: number, y: number) => void
  destroy: () => void
}

let renderer: WebGLRenderer | undefined
let environment: Texture | undefined
const views = new Set<View>()
const clock = new Ticker()
const camera = new PerspectiveCamera(FOV, 1, 0.1, 40)
let frame = 0
let count = 0
let time = 3

function stage(): WebGLRenderer {
  if (!renderer) {
    renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
    renderer.toneMapping = NeutralToneMapping
    renderer.toneMappingExposure = 1.05
    const pmrem = new PMREMGenerator(renderer)
    environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()
  }
  return renderer
}

function draw(view: View): void {
  const gl = stage()
  const { canvas, context, world } = view
  const ratio = Math.min(window.devicePixelRatio, 1.75)
  const width = Math.round(canvas.clientWidth * ratio)
  const height = Math.round(canvas.clientHeight * ratio)
  if (!width || !height) return
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  // The shared surface only ever grows; every view uses its lower-left corner.
  const surface = gl.domElement
  if (surface.width < width || surface.height < height) {
    gl.setSize(Math.max(surface.width, width), Math.max(surface.height, height), false)
  }
  gl.setViewport(0, 0, width, height)
  gl.setScissor(0, 0, width, height)
  gl.setScissorTest(true)

  camera.aspect = width / height
  const reach = Math.max(2.05, 1.75 / camera.aspect)
  const distance = reach / 2 / Math.tan((FOV * Math.PI) / 360)
  camera.position.set(view.look.x * 0.7, 0.12 - view.look.y * 0.4, distance)
  camera.lookAt(0, 0, -0.4)
  camera.updateProjectionMatrix()
  world.update(time + view.offset, view.energy)
  world.hero.position.z = view.energy * 0.25
  gl.render(view.scene, camera)
  context.drawImage(surface, 0, surface.height - height, width, height, 0, 0, width, height)
}

function tick(): void {
  frame = 0
  const dt = Math.min(clock.getDelta(), 0.05)
  const still = prefersStill()
  time += still ? 0 : dt
  count++
  let index = 0
  let busy = false
  for (const view of views) {
    index++
    if (!view.visible) continue
    busy ||= !still
    view.energy = damp(view.energy, view.hovered ? 1 : 0, 6, dt)
    view.look.x = damp(view.look.x, view.look.toX, 6, dt)
    view.look.y = damp(view.look.y, view.look.toY, 6, dt)
    // Idle views take turns; the one under the pointer gets every frame.
    if (view.dirty || (!still && (view.hovered || (count + index) % 2 === 0))) {
      draw(view)
      view.dirty = false
    }
  }
  if (busy && !document.hidden) wake()
}

function wake(): void {
  if (!frame) frame = requestAnimationFrame(tick)
}

document.addEventListener('visibilitychange', () => {
  clock.getDelta()
  wake()
})

export function mountWorld(canvas: HTMLCanvasElement, slug: string): WorldHandle {
  stage()
  const world = buildWorld(slug)
  const scene = new Scene()
  scene.environment = environment ?? null
  scene.environmentIntensity = 0.5
  const sun = new DirectionalLight('#fff6e6', 2.4)
  sun.position.set(-2.5, 4, 6)
  scene.add(new HemisphereLight('#ffffff', '#3b5560', 1.3), sun, world.group)

  const view: View = {
    canvas,
    context: canvas.getContext('2d', { alpha: false })!,
    scene,
    world,
    visible: false,
    hovered: false,
    energy: 0,
    look: { x: 0, y: 0, toX: 0, toY: 0 },
    dirty: true,
    offset: slug.length * 1.3,
  }
  views.add(view)

  const seen = new IntersectionObserver(
    ([entry]) => {
      view.visible = entry?.isIntersecting ?? false
      view.dirty = true
      wake()
    },
    { rootMargin: '120px' },
  )
  seen.observe(canvas)
  const resize = new ResizeObserver(() => {
    view.dirty = true
    wake()
  })
  resize.observe(canvas)

  return {
    hover(value) {
      view.hovered = value
      if (!value) view.look.toX = view.look.toY = 0
    },
    look(x, y) {
      view.look.toX = x
      view.look.toY = y
    },
    destroy() {
      seen.disconnect()
      resize.disconnect()
      views.delete(view)
      disposeTree(scene)
    },
  }
}
