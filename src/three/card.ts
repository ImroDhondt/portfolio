import {
  CanvasTexture,
  DoubleSide,
  EqualStencilFunc,
  AdditiveBlending,
  AlwaysStencilFunc,
  BufferAttribute,
  BufferGeometry,
  ExtrudeGeometry,
  Group,
  KeepStencilOp,
  Mesh,
  MeshBasicMaterial,
  MeshMatcapMaterial,
  OctahedronGeometry,
  type Material,
  type Object3D,
  Path,
  PlaneGeometry,
  ReplaceStencilOp,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Points,
  PointsMaterial,
  ShaderMaterial,
  type Texture,
  Vector2,
} from 'three'
import { accentFor } from './support'
import { freeTexture, loadTexture } from './textures'

export const CARD_WIDTH = 2
export const CARD_HEIGHT = 2.86
const WINDOW = { left: -0.88, right: 0.88, bottom: -0.86, top: 1.31, radius: 0.12 }

/** Render passes: a card is drawn in this order, on its own layer each time. */
export const LAYER = { shadow: 1, mask: 2, world: 3, frame: 4, hero: 5 } as const

export interface CardText {
  title: string
  kind: string
}

function rounded<T extends Path>(path: T, left: number, bottom: number, right: number, top: number, r: number): T {
  path.moveTo(left + r, bottom)
  path.lineTo(right - r, bottom)
  path.quadraticCurveTo(right, bottom, right, bottom + r)
  path.lineTo(right, top - r)
  path.quadraticCurveTo(right, top, right - r, top)
  path.lineTo(left + r, top)
  path.quadraticCurveTo(left, top, left, top - r)
  path.lineTo(left, bottom + r)
  path.quadraticCurveTo(left, bottom, left + r, bottom)
  return path
}

function windowPath<T extends Path>(path: T): T {
  return rounded(path, WINDOW.left, WINDOW.bottom, WINDOW.right, WINDOW.top, WINDOW.radius)
}

const halfW = CARD_WIDTH / 2
const halfH = CARD_HEIGHT / 2

function frameGeometry(): ExtrudeGeometry {
  const shape = rounded(new Shape(), -halfW, -halfH, halfW, halfH, 0.17)
  shape.holes.push(windowPath(new Path()))
  return new ExtrudeGeometry(shape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelSize: 0.018,
    bevelThickness: 0.022,
    bevelSegments: 3,
    curveSegments: 10,
  })
}

let shadowTexture: CanvasTexture | undefined

function softShadow(): CanvasTexture {
  if (shadowTexture) return shadowTexture
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 176
  const context = canvas.getContext('2d')!
  context.filter = 'blur(11px)'
  context.fillStyle = '#000'
  context.beginPath()
  context.roundRect(24, 24, 80, 128, 12)
  context.fill()
  shadowTexture = new CanvasTexture(canvas)
  return shadowTexture
}

/** Draws the name plate. Text is wrapped to at most two lines. */
function paintPlate(canvas: HTMLCanvasElement, text: CardText, accent: string): void {
  const context = canvas.getContext('2d')!
  const { width, height } = canvas
  context.clearRect(0, 0, width, height)
  context.textAlign = 'center'
  context.textBaseline = 'alphabetic'

  const words = text.title.split(' ')
  const wrap = (size: number): string[] => {
    context.font = `750 ${size}px "Archivo Variable", sans-serif`
    const lines: string[] = ['']
    for (const word of words) {
      const candidate = `${lines[lines.length - 1]} ${word}`.trim()
      if (context.measureText(candidate).width > width * 0.95 && lines[lines.length - 1]) lines.push(word)
      else lines[lines.length - 1] = candidate
    }
    return lines
  }
  let size = 88
  let lines = wrap(size)
  if (lines.length > 1) lines = wrap((size = 66))
  while ((lines.length > 2 || lines.some((line) => context.measureText(line).width > width * 0.95)) && size > 40) {
    size -= 4
    lines = wrap(size)
  }
  const leading = size * 0.98
  const top = height * (lines.length > 1 ? 0.31 : 0.36) - ((lines.length - 1) * leading) / 2 + size * 0.34
  context.fillStyle = '#ffffff'
  lines.forEach((line, i) => context.fillText(line, width / 2, top + i * leading))

  context.font = '600 36px "Archivo Variable", sans-serif'
  context.fillStyle = accent
  context.fillText(text.kind, width / 2, height * 0.87)
}

/** The window: the background of the art, shifted by its own depth map. */
function windowMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      plate: { value: null },
      depth: { value: null },
      look: { value: new Vector2() },
      shown: { value: 0 },
      dim: { value: 0 },
      // The depth map covers the full 16:9 picture, the plate only its middle.
      part: { value: 732 / 1600 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D plate, depth;
      uniform vec2 look;
      uniform float shown, dim, part;
      varying vec2 vUv;
      void main() {
        vec2 uv = (vUv - .5) / 1.12 + .5;
        for (int i = 0; i < 16; i++) {
          float layer = 1. - float(i) / 15.;
          vec2 probe = uv + look * (layer - .15);
          if (texture2D(depth, vec2((probe.x - .5) * part + .5, probe.y)).r >= layer || i == 15) { uv = probe; break; }
        }
        vec3 colour = texture2D(plate, clamp(uv, .002, .998)).rgb;
        float edge = smoothstep(0., .07, min(min(vUv.x, 1. - vUv.x) * .82, min(vUv.y, 1. - vUv.y)));
        gl_FragColor = vec4(colour * mix(.42, 1., edge) * (1. - dim) * shown, 1.);
      }`,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: EqualStencilFunc,
    stencilZPass: KeepStencilOp,
  })
}

const SPARKS = 34

function sparks(colour: string): Points<BufferGeometry, PointsMaterial> {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(SPARKS * 3), 3))
  const dot = document.createElement('canvas')
  dot.width = dot.height = 32
  const context = dot.getContext('2d')!
  const glow = context.createRadialGradient(16, 16, 0, 16, 16, 16)
  glow.addColorStop(0, '#fff')
  glow.addColorStop(0.3, 'rgba(255,255,255,.75)')
  glow.addColorStop(1, 'transparent')
  context.fillStyle = glow
  context.fillRect(0, 0, 32, 32)
  const points = new Points(
    geometry,
    new PointsMaterial({
      color: colour,
      map: new CanvasTexture(dot),
      size: 0.05,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: AdditiveBlending,
      toneMapped: false,
    }),
  )
  points.frustumCulled = false
  return points
}

/**
 * One trading card: a metal frame around a window into the project's art.
 *
 * The window is masked by a stencil. The subject of the art is a separate
 * layer; when the card is picked it comes forward and leans over the frame.
 */
export class Card {
  readonly root = new Group()
  private readonly plate: { canvas: HTMLCanvasElement; texture: CanvasTexture }
  private readonly accent: string
  private readonly view = windowMaterial()
  private readonly subject = new Group()
  private readonly inside: MeshBasicMaterial
  private readonly outside: MeshBasicMaterial
  private readonly dust: Points<BufferGeometry, PointsMaterial>
  private readonly textures: Texture[] = []

  constructor(
    readonly slug: string,
    text: CardText,
    /** Light baked onto a ball, see scripts/hand-shine.mjs. */
    shine: { metal: Texture; glass: Texture },
  ) {
    this.accent = accentFor(slug)

    const shadow = new Mesh(
      new PlaneGeometry(CARD_WIDTH * 1.6, CARD_HEIGHT * 1.375),
      new MeshBasicMaterial({ map: softShadow(), transparent: true, opacity: 0.6, depthWrite: false }),
    )
    shadow.position.set(0, -0.1, -0.06)
    shadow.layers.set(LAYER.shadow)

    const mask = new Mesh(
      new ShapeGeometry(windowPath(new Shape()), 10),
      new MeshBasicMaterial({
        colorWrite: false,
        depthWrite: false,
        side: DoubleSide,
        stencilWrite: true,
        stencilRef: 1,
        stencilFunc: AlwaysStencilFunc,
        stencilZPass: ReplaceStencilOp,
      }),
    )
    mask.layers.set(LAYER.mask)

    const width = WINDOW.right - WINDOW.left
    const height = WINDOW.top - WINDOW.bottom
    const middle = (WINDOW.top + WINDOW.bottom) / 2
    const picture = new Mesh(new PlaneGeometry(width, height), this.view)
    picture.position.set(0, middle, 0)
    picture.layers.set(LAYER.world)

    // The subject layer is a little wider than the window, so it can lean out.
    const layer = { transparent: true, depthTest: false, depthWrite: false, toneMapped: false }
    this.inside = new MeshBasicMaterial({
      ...layer,
      opacity: 0,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: EqualStencilFunc,
      stencilZPass: KeepStencilOp,
    })
    this.outside = new MeshBasicMaterial({ ...layer, opacity: 0 })
    const sheet = new PlaneGeometry((height * 880) / 900, height)
    const back = new Mesh(sheet, this.inside)
    back.renderOrder = 1
    back.layers.set(LAYER.world)
    const front = new Mesh(sheet, this.outside)
    front.layers.set(LAYER.hero)
    this.subject.position.y = middle
    this.subject.add(back, front)

    this.dust = sparks(this.accent)
    this.dust.renderOrder = 2
    this.dust.layers.set(LAYER.hero)

    const metal = new MeshMatcapMaterial({ color: '#0d3036', matcap: shine.metal, toneMapped: false })
    const colour = new MeshMatcapMaterial({ color: this.accent, matcap: shine.metal, toneMapped: false })
    const frame = new Mesh(frameGeometry(), metal)
    const line = (grow: number, thick: number, depth: number) => {
      const shape = rounded(
        new Shape(),
        WINDOW.left - grow - thick,
        WINDOW.bottom - grow - thick,
        WINDOW.right + grow + thick,
        WINDOW.top + grow + thick,
        WINDOW.radius + grow + thick,
      )
      shape.holes.push(
        rounded(new Path(), WINDOW.left - grow, WINDOW.bottom - grow, WINDOW.right + grow, WINDOW.top + grow, WINDOW.radius + grow),
      )
      return new Mesh(
        new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 10 }),
        colour,
      )
    }
    const rim = rounded(new Shape(), -halfW + 0.035, -halfH + 0.035, halfW - 0.035, halfH - 0.035, 0.145)
    rim.holes.push(rounded(new Path(), -halfW + 0.043, -halfH + 0.043, halfW - 0.043, halfH - 0.043, 0.138))
    const edge = new Mesh(new ExtrudeGeometry(rim, { depth: 0.078, bevelEnabled: false, curveSegments: 10 }), colour)
    const gem = new Mesh(
      new OctahedronGeometry(0.11, 0),
      new MeshMatcapMaterial({ color: this.accent, matcap: shine.glass, flatShading: true, toneMapped: false }),
    )
    gem.position.set(0, WINDOW.bottom - 0.014, 0.09)
    gem.scale.set(1.3, 0.85, 0.7)
    const studs = [-1, 1].map((side) => {
      const stud = new Mesh(new OctahedronGeometry(0.038, 0), gem.material)
      stud.position.set(side * 0.215, WINDOW.bottom - 0.014, 0.09)
      return stud
    })

    const canvas = document.createElement('canvas')
    canvas.width = 720
    canvas.height = 200
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    this.plate = { canvas, texture }
    const label = new Mesh(
      new PlaneGeometry(1.76, 0.489),
      new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false }),
    )
    label.position.set(0, -1.155, 0.08)
    const parts = [frame, line(0, 0.022, 0.085), line(0.034, 0.006, 0.074), edge, gem, ...studs, label]
    for (const part of parts) part.layers.set(LAYER.frame)

    this.root.add(shadow, mask, picture, this.subject, ...parts, this.dust)
    this.setText(text)
  }

  /** Fetches the art. Returns the textures, so they can be uploaded one by one. */
  async load(): Promise<Texture[]> {
    const base = `${import.meta.env.BASE_URL}art/${this.slug}/`
    const [plate, subject, depth] = await Promise.all(
      ['card', 'card-pop', 'depth'].map((name) => loadTexture(`${base}${name}.webp`)),
    )
    this.textures.push(plate!, subject!, depth!)
    subject!.colorSpace = SRGBColorSpace
    subject!.anisotropy = 4
    this.view.uniforms.plate!.value = plate
    this.view.uniforms.depth!.value = depth
    this.view.uniforms.shown!.value = 1
    this.inside.map = this.outside.map = subject!
    this.inside.needsUpdate = this.outside.needsUpdate = true
    this.inside.opacity = 1
    return [plate!, subject!, depth!, this.plate.texture]
  }

  setText(text: CardText): void {
    paintPlate(this.plate.canvas, text, this.accent)
    this.plate.texture.needsUpdate = true
  }

  /** `pop` 0: behind the glass. `pop` 1: the subject leans over the frame. */
  update(t: number, pop: number, tilt: { x: number; y: number }): void {
    const sway = { x: Math.sin(t * 0.5) * 0.007, y: Math.cos(t * 0.4) * 0.005 }
    ;(this.view.uniforms.look!.value as Vector2).set(-tilt.x * 0.1 + sway.x, tilt.y * 0.09 + sway.y)
    this.view.uniforms.dim!.value = pop * 0.14
    this.subject.position.z = pop * 0.42
    this.subject.position.y = (WINDOW.top + WINDOW.bottom) / 2 + pop * 0.09
    this.subject.position.x = tilt.x * 0.1 * (1 - pop) + sway.x * 2
    this.subject.scale.setScalar(1 + pop * 0.15 + Math.sin(t * 0.9) * 0.006)
    if (this.inside.map) this.outside.opacity = Math.min(pop * 1.4, 1)

    this.dust.material.opacity = pop * 0.9
    if (pop > 0.02) {
      const spots = this.dust.geometry.getAttribute('position') as BufferAttribute
      for (let i = 0; i < SPARKS; i++) {
        const life = (t * (0.07 + (i % 7) * 0.012) + i * 0.618) % 1
        const side = ((i * 0.7548) % 1) * 2 - 1
        spots.setXYZ(i, side * 1.05 + Math.sin(t * 0.7 + i) * 0.09, -0.9 + life * 2.7, 0.25 + ((i * 0.57) % 1) * 0.5)
      }
      spots.needsUpdate = true
      this.dust.material.size = 0.045
    }
  }

  dispose(): void {
    this.plate.texture.dispose()
    this.dust.material.map?.dispose()
    this.textures.forEach(freeTexture)
  }
}

export function disposeTree(root: Object3D): void {
  root.traverse((object) => {
    if (object instanceof Mesh || object instanceof Points) {
      object.geometry.dispose()
      const material = object.material as Material | Material[]
      ;(Array.isArray(material) ? material : [material]).forEach((item) => item.dispose())
    }
  })
}
