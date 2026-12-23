import {
  CanvasTexture,
  DoubleSide,
  EqualStencilFunc,
  AlwaysStencilFunc,
  ExtrudeGeometry,
  Group,
  KeepStencilOp,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  Path,
  Plane,
  PlaneGeometry,
  ReplaceStencilOp,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  type Object3D,
} from 'three'
import { buildWorld, paletteFor, type World } from './worlds'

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
  const top = height * (lines.length > 1 ? 0.33 : 0.4) - ((lines.length - 1) * leading) / 2 + size * 0.34
  context.fillStyle = '#ffffff'
  lines.forEach((line, i) => context.fillText(line, width / 2, top + i * leading))

  context.font = '600 36px "Archivo Variable", sans-serif'
  context.fillStyle = accent
  context.fillText(text.kind, width / 2, height * 0.94)
}

/** Every material below an object that is not already collected elsewhere. */
function materialsOf(root: Object3D): Material[] {
  const found = new Set<Material>()
  root.traverse((object) => {
    if (object instanceof Mesh) {
      const material = object.material as Material | Material[]
      ;(Array.isArray(material) ? material : [material]).forEach((item) => found.add(item))
    }
  })
  return [...found]
}

/**
 * One trading card: a frame around a window into the project's world.
 *
 * The world is only visible through the window (a stencil mask). Its hero may
 * lean out of the frame; that part is drawn again in front, cut off exactly
 * at the plane of the card.
 */
export class Card {
  readonly root = new Group()
  readonly world: World
  private readonly plane = new Plane()
  private readonly heroHolder = new Group()
  private readonly heroMaterials: Material[]
  private readonly plate: { canvas: HTMLCanvasElement; texture: CanvasTexture }
  private readonly accent: string

  constructor(
    readonly slug: string,
    text: CardText,
  ) {
    const palette = paletteFor(slug)
    this.accent = palette.accent
    this.world = buildWorld(slug)

    // The hero moves to its own holder, so `pop` can push it out of the frame.
    this.world.group.add(this.heroHolder)
    this.heroHolder.add(this.world.hero)
    this.world.group.position.y = 0.22

    const worldMaterials = materialsOf(this.world.group)
    this.heroMaterials = materialsOf(this.world.hero)
    for (const material of worldMaterials) {
      material.stencilWrite = true
      material.stencilRef = 1
      material.stencilFunc = EqualStencilFunc
      material.stencilZPass = KeepStencilOp
    }
    for (const material of this.heroMaterials) material.clippingPlanes = [this.plane]
    this.world.group.traverse((object) => object.layers.set(LAYER.world))
    this.world.hero.traverse((object) => {
      if (!object.userData.inside) object.layers.enable(LAYER.hero)
    })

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

    const frame = new Mesh(
      frameGeometry(),
      new MeshStandardMaterial({ color: '#0b2c31', roughness: 0.34, metalness: 0.55 }),
    )
    const trimShape = rounded(new Shape(), WINDOW.left - 0.025, WINDOW.bottom - 0.025, WINDOW.right + 0.025, WINDOW.top + 0.025, 0.14)
    trimShape.holes.push(windowPath(new Path()))
    const trim = new Mesh(
      new ExtrudeGeometry(trimShape, { depth: 0.085, bevelEnabled: false, curveSegments: 10 }),
      new MeshStandardMaterial({ color: palette.accent, roughness: 0.3, metalness: 0.35 }),
    )
    const gem = new Mesh(
      new OctahedronGeometry(0.11, 0),
      new MeshStandardMaterial({ color: palette.accent, roughness: 0.15, metalness: 0.2, flatShading: true }),
    )
    gem.position.set(0, WINDOW.bottom - 0.012, 0.09)
    gem.scale.set(1.25, 0.8, 0.6)

    const canvas = document.createElement('canvas')
    canvas.width = 720
    canvas.height = 200
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    this.plate = { canvas, texture }
    const label = new Mesh(
      new PlaneGeometry(1.76, 0.489),
      new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
    )
    label.position.set(0, -1.155, 0.078)
    for (const part of [frame, trim, gem, label]) part.layers.set(LAYER.frame)

    this.root.add(shadow, mask, this.world.group, frame, trim, gem, label)
    this.setText(text)
  }

  setText(text: CardText): void {
    paintPlate(this.plate.canvas, text, this.accent)
    this.plate.texture.needsUpdate = true
  }

  /** `pop` 0: safely behind the glass. `pop` 1: well out of the frame. */
  update(t: number, pop: number): void {
    this.world.update(t, pop)
    this.heroHolder.position.z = -0.78 + pop * 1.05
    this.heroHolder.scale.setScalar(1 + pop * 0.12)
  }

  /** Hero drawn through the window, together with its world. */
  showInside(): void {
    for (const material of this.heroMaterials) material.stencilFunc = EqualStencilFunc
    this.plane.normal.set(0, 0, 1)
    this.plane.constant = 1000
  }

  /** Only the part of the hero in front of the card, free of the window. */
  showOutside(): void {
    for (const material of this.heroMaterials) material.stencilFunc = AlwaysStencilFunc
    this.plane.normal.set(0, 0, 1)
    this.plane.constant = 0
    this.plane.applyMatrix4(this.root.matrixWorld)
  }

  dispose(): void {
    this.plate.texture.dispose()
  }
}
