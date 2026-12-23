import {
  BufferAttribute,
  BufferGeometry,
  LinearFilter,
  Mesh,
  NoColorSpace,
  OrthographicCamera,
  RawShaderMaterial,
  Scene,
  GLSL3,
  type Texture,
  Vector2,
  WebGLRenderer,
} from 'three'
import { breathe, damp, prefersStill, Ticker } from './support'
import { freeTexture, loadTexture } from './textures'

/**
 * Gives the rendered project art real depth.
 *
 * Every picture is a background, a depth map of that background and the
 * subject on its own layer. The shader shifts them by depth when the pointer
 * moves or the page scrolls. One hidden renderer serves every canvas on the
 * page, because browsers only allow a handful of WebGL contexts.
 */
const VERTEX = /* glsl */ `
in vec3 position;
out vec2 vUv;
void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position, 1.); }`

const FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D plate, subject, depth;
uniform vec2 look, cover, focus;
uniform float energy, zoom, ratio;
in vec2 vUv;
out vec4 color;
vec2 picture(vec2 uv, float z) { return focus + (uv - .5) * cover / z; }
void main() {
  vec2 uv = picture(vUv, 1.07 + zoom);
  vec2 shift = look * vec2(1., ratio) * .034;
  // March from near to far, so near parts correctly slide over far ones.
  vec2 at = uv; float hit = 0.;
  for (int i = 0; i < 20; i++) {
    float layer = 1. - float(i) / 19.;
    vec2 probe = uv + shift * (layer - .12);
    if (texture(depth, probe).r >= layer) { at = probe; hit = layer; break; }
    at = probe;
  }
  vec3 base = texture(plate, clamp(at, .001, .999)).rgb;
  vec2 suv = picture(vUv, 1.07 + zoom + energy * .05) + shift * .95;
  vec4 top = texture(subject, clamp(suv, .001, .999));
  base *= 1. - .16 * energy * (1. - top.a);
  color = vec4(mix(base, top.rgb, top.a), 1.);
}`

export interface ArtOptions {
  /** Folder url, e.g. /art/edge-case/ */
  base: string
  size: 'wide' | 'small'
  /** Horizontal and vertical focus of the crop, 0 to 1 from the bottom left. */
  focus: [number, number]
  onReady: () => void
}

export interface ArtHandle {
  hover: (value: boolean) => void
  look: (x: number, y: number) => void
  /** Slow push into the picture, 0 to 1. */
  zoom: (value: number) => void
  destroy: () => void
}

interface View {
  canvas: HTMLCanvasElement
  context: CanvasRenderingContext2D
  textures: Texture[]
  focus: Vector2
  visible: boolean
  dirty: boolean
  hovered: boolean
  energy: number
  zoom: number
  toZoom: number
  look: Vector2
  toLook: Vector2
  phase: number
}

const views = new Set<View>()
const clock = new Ticker()
const PICTURE = 16 / 9
let gl: WebGLRenderer | undefined
let scene: Scene
let camera: OrthographicCamera
let material: RawShaderMaterial
let frame = 0
let time = 0
let turn = 0

function stage(): WebGLRenderer {
  if (gl) return gl
  gl = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' })
  const triangle = new BufferGeometry()
  triangle.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
  material = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    depthTest: false,
    uniforms: {
      plate: { value: null },
      subject: { value: null },
      depth: { value: null },
      look: { value: new Vector2() },
      cover: { value: new Vector2(1, 1) },
      focus: { value: new Vector2(0.5, 0.5) },
      energy: { value: 0 },
      zoom: { value: 0 },
      ratio: { value: PICTURE },
    },
  })
  gl.debug.checkShaderErrors = import.meta.env.DEV
  const mesh = new Mesh(triangle, material)
  mesh.frustumCulled = false
  scene = new Scene()
  scene.add(mesh)
  camera = new OrthographicCamera()
  return gl
}

function draw(view: View): void {
  const renderer = stage()
  const ratio = Math.min(window.devicePixelRatio, 1.5)
  const width = Math.round(view.canvas.clientWidth * ratio)
  const height = Math.round(view.canvas.clientHeight * ratio)
  if (!width || !height) return
  if (view.canvas.width !== width || view.canvas.height !== height) {
    view.canvas.width = width
    view.canvas.height = height
  }
  // The shared surface only ever grows; every view uses its lower-left corner.
  const surface = renderer.domElement
  if (surface.width < width || surface.height < height) {
    renderer.setSize(Math.max(surface.width, width), Math.max(surface.height, height), false)
  }
  renderer.setViewport(0, 0, width, height)
  renderer.setScissor(0, 0, width, height)
  renderer.setScissorTest(true)

  const u = material.uniforms
  const aspect = width / height
  const cover = u.cover!.value as Vector2
  if (aspect > PICTURE) cover.set(1, PICTURE / aspect)
  else cover.set(aspect / PICTURE, 1)
  // Keep the crop inside the picture, whatever the focus point asks for.
  const margin = 0.94
  ;(u.focus!.value as Vector2).set(
    Math.min(Math.max(view.focus.x, (cover.x * margin) / 2), 1 - (cover.x * margin) / 2),
    Math.min(Math.max(view.focus.y, (cover.y * margin) / 2), 1 - (cover.y * margin) / 2),
  )
  ;[u.plate!.value, u.subject!.value, u.depth!.value] = view.textures
  const sway = 0.28
  ;(u.look!.value as Vector2).set(
    -view.look.x - Math.sin(time * 0.42 + view.phase) * sway,
    view.look.y + Math.cos(time * 0.33 + view.phase) * sway * 0.6,
  )
  u.energy!.value = view.energy
  u.zoom!.value = view.zoom * 0.22
  renderer.render(scene, camera)
  view.context.drawImage(surface, 0, surface.height - height, width, height, 0, 0, width, height)
}

function tick(): void {
  frame = 0
  const dt = Math.min(clock.getDelta(), 0.05)
  time += dt
  turn++
  let index = 0
  let busy = false
  for (const view of views) {
    index++
    if (!view.visible || !view.textures.length) continue
    busy = true
    view.energy = damp(view.energy, view.hovered ? 1 : 0, 6, dt)
    view.zoom = damp(view.zoom, view.toZoom, 8, dt)
    view.look.x = damp(view.look.x, view.toLook.x, 5, dt)
    view.look.y = damp(view.look.y, view.toLook.y, 5, dt)
    // Idle pictures take turns; the one under the pointer gets every frame.
    if (view.dirty || view.hovered || (turn + index) % 2 === 0) draw(view)
    view.dirty = false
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

export function mountArt(canvas: HTMLCanvasElement, options: ArtOptions): ArtHandle | undefined {
  // The still picture below the canvas already shows everything.
  if (prefersStill()) return undefined
  const view: View = {
    canvas,
    context: canvas.getContext('2d', { alpha: false })!,
    textures: [],
    focus: new Vector2(...options.focus),
    visible: false,
    dirty: true,
    hovered: false,
    energy: 0,
    zoom: 0,
    toZoom: 0,
    look: new Vector2(),
    toLook: new Vector2(),
    phase: options.base.length * 1.7,
  }
  let gone = false
  const { base, size } = options
  void Promise.all([`${base}${size}.webp`, `${base}${size}-hero.webp`, `${base}depth.webp`].map(loadTexture))
    .then(async (textures) => {
      for (const texture of textures) {
        // Colours pass straight through, so the canvas matches the still image.
        texture.colorSpace = NoColorSpace
        texture.generateMipmaps = false
        texture.minFilter = LinearFilter
      }
      // One upload per frame, so the page keeps moving.
      for (const texture of textures) {
        await breathe()
        if (gone) return textures.forEach(freeTexture)
        stage().initTexture(texture)
      }
      await stage().compileAsync(scene, camera)
      if (gone) return textures.forEach(freeTexture)
      view.textures = textures
      draw(view)
      options.onReady()
      wake()
    })
    .catch(() => undefined)

  views.add(view)
  const seen = new IntersectionObserver(
    ([entry]) => {
      view.visible = entry?.isIntersecting ?? false
      view.dirty = true
      wake()
    },
    { rootMargin: '80px' },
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
      if (!value) view.toLook.set(0, 0)
    },
    look: (x, y) => view.toLook.set(x, y),
    zoom(value) {
      view.toZoom = value
      wake()
    },
    destroy() {
      gone = true
      seen.disconnect()
      resize.disconnect()
      views.delete(view)
      view.textures.forEach(freeTexture)
    },
  }
}
