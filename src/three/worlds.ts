import {
  BackSide,
  BufferAttribute,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  OctahedronGeometry,
  Path,
  PointLight,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

/**
 * One small 3D scene per project: the idea behind it, never a mock interface.
 *
 * A world is built around the origin. The card window sits at z = 0, about
 * 1.8 wide and 2.2 high; scenery lives behind it and `hero` is the one object
 * that is allowed to step out of the frame.
 */
export interface World {
  group: Group
  hero: Group
  /** `t` is time in seconds, `energy` runs from 0 (idle) to 1 (picked). */
  update: (t: number, energy: number) => void
}

export interface Palette {
  top: string
  bottom: string
  accent: string
}

export const palettes: Record<string, Palette> = {
  'qhse-platform': { top: '#19b8a4', bottom: '#04403f', accent: '#51e3d1' },
  howestprime: { top: '#3f74ff', bottom: '#101c5c', accent: '#8fb0ff' },
  'freeze-or-sneeze': { top: '#b9ecff', bottom: '#3a8fd0', accent: '#8fd9ff' },
  'edge-case': { top: '#26324a', bottom: '#080b14', accent: '#ff5c7a' },
  'keepers-of-conflict': { top: '#d2362f', bottom: '#3b0912', accent: '#ffc45c' },
  adria: { top: '#ffb454', bottom: '#8c3a17', accent: '#f2cc60' },
  'ghost-haunter-incremental': { top: '#9a7bff', bottom: '#281358', accent: '#b7a6ff' },
}

const fallbackPalette: Palette = { top: '#19b8a4', bottom: '#04403f', accent: '#51e3d1' }

export function paletteFor(slug: string): Palette {
  return palettes[slug] ?? fallbackPalette
}

/* Helpers ------------------------------------------------------------ */

function solid(color: string, roughness = 0.45, metalness = 0, extra = {}): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, roughness, metalness, ...extra })
}

function glow(color: string, opacity = 1): MeshBasicMaterial {
  return new MeshBasicMaterial({ color, transparent: opacity < 1, opacity })
}

function mesh(
  geometry: ConstructorParameters<typeof Mesh>[0],
  material: Material,
  position: [number, number, number] = [0, 0, 0],
  rotation: [number, number, number] = [0, 0, 0],
): Mesh {
  const object = new Mesh(geometry, material)
  object.position.set(...position)
  object.rotation.set(...rotation)
  return object
}

/** Deterministic pseudo-random numbers, so a world looks the same every visit. */
function seeded(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

/** A sphere around the whole world, shaded from `top` to `bottom`. */
function backdrop({ top, bottom }: Palette): Mesh {
  const geometry = new SphereGeometry(7, 24, 16)
  const position = geometry.getAttribute('position')
  const from = new Color(bottom)
  const to = new Color(top)
  const mixed = new Color()
  const colors = new Float32Array(position.count * 3)
  for (let i = 0; i < position.count; i++) {
    const height = Math.min(Math.max((position.getY(i) + 2.6) / 5.2, 0), 1)
    mixed.lerpColors(from, to, height)
    mixed.toArray(colors, i * 3)
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  const object = new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, side: BackSide, depthWrite: false }))
  object.renderOrder = -1
  return object
}

/** Drifting specks that give the space behind the window some depth. */
function motes(color: string, count: number, size: number, rise: number, seed: number) {
  const random = seeded(seed)
  const object = new InstancedMesh(new IcosahedronGeometry(size, 1), glow(color, 0.75), count)
  object.frustumCulled = false
  const seeds = Array.from({ length: count }, () => ({
    x: (random() - 0.5) * 7,
    y: random() * 4,
    z: -0.4 - random() * 3,
    scale: 0.4 + random(),
    phase: random() * 6,
  }))
  const dummy = new Object3D()
  const update = (t: number) => {
    seeds.forEach((s, i) => {
      dummy.position.set(s.x + Math.sin(t * 0.5 + s.phase) * 0.12, ((((s.y + t * rise) % 4) + 4) % 4) - 2, s.z)
      dummy.scale.setScalar(s.scale)
      dummy.updateMatrix()
      object.setMatrixAt(i, dummy.matrix)
    })
    object.instanceMatrix.needsUpdate = true
  }
  return { object, update }
}

function start(palette: Palette) {
  const group = new Group()
  const hero = new Group()
  group.add(backdrop(palette), hero)
  const lamp = new PointLight(palette.accent, 6, 8)
  lamp.position.set(-1.6, 1.2, -0.6)
  group.add(lamp)
  return { group, hero }
}

function polygon(points: [number, number][]): Shape {
  return new Shape(points.map(([x, y]) => new Vector2(x, y)))
}

/* Worlds ------------------------------------------------------------- */

/** QHSE: records pass through one approval gate after another. */
function qhse(palette: Palette): World {
  const { group, hero } = start(palette)

  const gates: Mesh[] = []
  const gateGeometry = new TorusGeometry(0.98, 0.05, 10, 4, Math.PI * 2)
  for (let i = 0; i < 4; i++) {
    const gate = mesh(gateGeometry, solid('#bff7ec', 0.3, 0.2), [0, 0, -0.9 - i * 0.95], [0, 0, Math.PI / 4])
    gate.scale.setScalar(1.12)
    gates.push(gate)
    group.add(gate)
  }

  const sheetGeometry = new RoundedBoxGeometry(0.34, 0.46, 0.03, 2, 0.02)
  const sheetMaterial = solid('#f5fffb', 0.7)
  const sheets = Array.from({ length: 7 }, (_, i) => {
    const sheet = mesh(sheetGeometry, sheetMaterial)
    sheet.userData = { lane: (i % 3) - 1, offset: i / 7 }
    group.add(sheet)
    return sheet
  })

  hero.add(mesh(new RoundedBoxGeometry(0.94, 1.22, 0.09, 3, 0.07), solid('#0b5f5b', 0.4)))
  hero.add(mesh(new RoundedBoxGeometry(0.8, 1.02, 0.05, 3, 0.03), solid('#fbfffd', 0.7), [0, -0.03, 0.05]))
  hero.add(mesh(new RoundedBoxGeometry(0.36, 0.13, 0.1, 3, 0.04), solid('#ffcf5c', 0.3, 0.4), [0, 0.58, 0.07]))
  for (let i = 0; i < 3; i++) {
    const y = 0.28 - i * 0.18
    hero.add(mesh(new RoundedBoxGeometry(0.1, 0.1, 0.03, 2, 0.02), solid('#19b8a4'), [-0.26, y, 0.085]))
    hero.add(mesh(new RoundedBoxGeometry(0.4 - i * 0.07, 0.05, 0.02, 2, 0.01), solid('#9dc9c4'), [0.05 - i * 0.035, y, 0.085]))
  }
  const check = new Group()
  check.add(mesh(new CylinderGeometry(0.27, 0.27, 0.09, 36), solid('#19c98f', 0.3), [0, 0, 0], [Math.PI / 2, 0, 0]))
  check.add(mesh(new RoundedBoxGeometry(0.07, 0.17, 0.05, 2, 0.02), solid('#ffffff'), [-0.08, -0.03, 0.06], [0, 0, 0.8]))
  check.add(mesh(new RoundedBoxGeometry(0.07, 0.3, 0.05, 2, 0.02), solid('#ffffff'), [0.055, 0.015, 0.06], [0, 0, -0.65]))
  check.position.set(0.32, -0.42, 0.13)
  hero.add(check)

  return {
    group,
    hero,
    update(t, energy) {
      sheets.forEach((sheet) => {
        const travel = (sheet.userData.offset + t * 0.055) % 1
        const lane = sheet.userData.lane as number
        sheet.position.set(lane * 0.42, Math.sin(travel * 9 + lane) * 0.16 + 0.45 - Math.abs(lane) * 0.7, -4.2 + travel * 3.7)
        sheet.rotation.set(0.1, Math.sin(t + lane) * 0.35, lane * 0.08)
        sheet.scale.setScalar(Math.min(travel * 6, 1, (1 - travel) * 6))
      })
      gates.forEach((gate, i) => gate.scale.setScalar(1.12 + Math.sin(t * 1.4 - i * 0.7) * 0.025))
      hero.rotation.set(-0.08, Math.sin(t * 0.6) * 0.22 + energy * 0.18, 0.06)
      hero.position.y = Math.sin(t * 0.9) * 0.04
      check.scale.setScalar(1 + Math.max(0, Math.sin(t * 1.8)) * 0.1 * (0.4 + energy))
    },
  }
}

/** Howestprime: a cinema whose services only talk through messages. */
function cinema(palette: Palette): World {
  const { group, hero } = start(palette)

  const disc = new Shape().absarc(0, 0, 0.68, 0, Math.PI * 2, false) as Shape
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2
    disc.holes.push(new Path().absarc(Math.cos(angle) * 0.39, Math.sin(angle) * 0.39, 0.165, 0, Math.PI * 2, true) as Path)
  }
  disc.holes.push(new Path().absarc(0, 0, 0.07, 0, Math.PI * 2, true) as Path)
  const plate = new ExtrudeGeometry(disc, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 36 })
  const steel = solid('#e9efff', 0.28, 0.65)
  hero.add(mesh(plate, steel, [0, 0, 0.1]), mesh(plate, steel, [0, 0, -0.17]))
  hero.add(mesh(new CylinderGeometry(0.55, 0.55, 0.2, 48), solid('#1a1f38', 0.55), [0, 0, 0], [Math.PI / 2, 0, 0]))
  hero.add(mesh(new CylinderGeometry(0.13, 0.13, 0.42, 24), solid('#ffcf5c', 0.3, 0.5), [0, 0, 0.02], [Math.PI / 2, 0, 0]))

  const stations: [number, number, number][] = [
    [-0.95, 0.85, -1.4],
    [0.95, 0.65, -1.9],
    [0.85, -0.85, -1.2],
    [-0.9, -0.75, -2.0],
  ]
  const shell = solid('#6f97ff', 0.35)
  stations.forEach((position) => {
    group.add(mesh(new RoundedBoxGeometry(0.46, 0.34, 0.34, 3, 0.06), shell, position))
    group.add(mesh(new SphereGeometry(0.035, 12, 8), glow('#7dffcf'), [position[0] + 0.14, position[1] + 0.08, position[2] + 0.18]))
  })
  const routes = stations.map((from, i) => {
    const to = stations[(i + 1) % stations.length]!
    const middle: [number, number, number] = [(from[0] + to[0]) * 0.3, (from[1] + to[1]) * 0.3, (from[2] + to[2]) / 2 - 0.5]
    const curve = new CatmullRomCurve3([new Vector3(...from), new Vector3(...middle), new Vector3(...to)])
    group.add(new Mesh(new TubeGeometry(curve, 28, 0.013, 6), glow('#a9c2ff', 0.6)))
    return curve
  })
  const events = routes.flatMap((curve) =>
    [0, 0.5].map((offset) => {
      const event = mesh(new SphereGeometry(0.05, 12, 8), glow('#ffe08a'))
      group.add(event)
      return { curve, event, offset }
    }),
  )
  const dust = motes('#c9d8ff', 26, 0.014, 0.05, 17)
  group.add(dust.object)

  return {
    group,
    hero,
    update(t, energy) {
      dust.update(t)
      events.forEach(({ curve, event, offset }) => curve.getPoint((t * 0.22 + offset) % 1, event.position))
      hero.rotation.set(0.12, Math.sin(t * 0.5) * 0.35 - 0.25, -t * (0.35 + energy * 0.25))
    },
  }
}

function germ(color: string, dark: string, face: boolean): Group {
  const body = new Group()
  body.add(mesh(new SphereGeometry(0.42, 36, 24), solid(color, 0.35)))
  const spike = new CapsuleGeometry(0.055, 0.16, 4, 10)
  const tip = new SphereGeometry(0.085, 14, 10)
  const spikeMaterial = solid(dark, 0.4)
  const up = new Vector3(0, 1, 0)
  const count = 18
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const ring = Math.sqrt(1 - y * y)
    const angle = i * 2.39996
    const direction = new Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring)
    // Keep the face clear.
    if (face && direction.z > 0.62) continue
    const arm = mesh(spike, spikeMaterial)
    arm.quaternion.setFromUnitVectors(up, direction)
    arm.position.copy(direction).multiplyScalar(0.48)
    const knob = mesh(tip, spikeMaterial)
    knob.position.copy(direction).multiplyScalar(0.62)
    body.add(arm, knob)
  }
  if (face) {
    for (const side of [-1, 1]) {
      body.add(mesh(new SphereGeometry(0.105, 20, 14), solid('#ffffff', 0.2), [side * 0.15, 0.07, 0.36]))
      body.add(mesh(new SphereGeometry(0.052, 14, 10), solid('#1b2230', 0.2), [side * 0.135, 0.055, 0.45]))
      body.add(mesh(new RoundedBoxGeometry(0.2, 0.05, 0.06, 2, 0.02), solid(dark), [side * 0.15, 0.2, 0.42], [0, 0, side * 0.38]))
    }
    body.add(mesh(new TorusGeometry(0.08, 0.02, 8, 18, Math.PI), solid('#1b2230'), [0, -0.17, 0.4], [-0.3, 0, 0]))
  }
  return body
}

/** Freeze or Sneeze: a grumpy germ, about to be put on ice. */
function clinic(palette: Palette): World {
  const { group, hero } = start(palette)
  const main = germ('#7bdc5a', '#3f9e3c', true)
  main.scale.setScalar(1.12)
  hero.add(main)

  const friends = (
    [
      ['#ff8fb0', '#d9507c', -0.85, 0.75, -1.7, 0.5],
      ['#ffc861', '#dd8f22', 0.95, 0.55, -2.1, 0.55],
      ['#b39bff', '#7a5be0', 0.8, -0.35, -1.3, 0.34],
    ] as const
  ).map(([color, dark, x, y, z, scale]) => {
    const friend = germ(color, dark, false)
    friend.position.set(x, y, z)
    friend.scale.setScalar(scale)
    group.add(friend)
    return friend
  })

  const ice = new MeshStandardMaterial({ color: '#e9fbff', roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.55 })
  const random = seeded(5)
  for (let i = 0; i < 11; i++) {
    const size = 0.32 + random() * 0.4
    const block = mesh(
      new RoundedBoxGeometry(size, size, size, 2, 0.05),
      ice,
      [-2.6 + i * 0.52, -1.2 + random() * 0.18, -0.7 - random() * 1.5],
      [random(), random() * 3, random() * 0.6],
    )
    group.add(block)
  }
  const snow = motes('#ffffff', 60, 0.024, -0.2, 9)
  group.add(snow.object)

  return {
    group,
    hero,
    update(t, energy) {
      snow.update(t)
      const shiver = Math.sin(t * 34) * 0.012 * energy
      hero.position.set(shiver, Math.sin(t * 1.3) * 0.05, 0)
      hero.rotation.set(Math.sin(t * 0.7) * 0.08, Math.sin(t * 0.55) * 0.35, Math.sin(t * 0.9) * 0.06)
      const breath = 1 + Math.sin(t * 2.6) * 0.02
      hero.scale.set(breath, 2 - breath, breath)
      friends.forEach((friend, i) => {
        friend.rotation.set(t * 0.3, t * 0.4 + i, 0)
        friend.position.y += Math.sin(t * 1.1 + i * 2) * 0.0012
      })
    },
  }
}

/** The tiers of Edge Case, shallow to deep, in the colours of the game. */
export const TIER_COLORS = ['#c9d3de', '#f2c84b', '#3ddc97', '#4ea3ff', '#b07cff', '#ff4d5e']

/** Edge Case: the bug falls past one floor per tier. */
function stack(palette: Palette): World {
  const { group, hero } = start(palette)

  const floor = polygon([[-1.9, -0.85], [1.9, -0.85], [1.9, 0.85], [-1.9, 0.85]])
  floor.holes.push(new Path().absarc(0, 0, 0.48, 0, Math.PI * 2, true) as Path)
  const floorGeometry = new ExtrudeGeometry(floor, { depth: 0.1, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 40 })
  floorGeometry.rotateX(Math.PI / 2)
  const spacing = 0.78
  const span = TIER_COLORS.length * spacing
  const floors = TIER_COLORS.map((color) => {
    const object = mesh(floorGeometry, solid(`#${new Color(color).multiplyScalar(0.62).getHexString()}`, 0.55, 0, { emissive: new Color(color), emissiveIntensity: 0.05 }), [0, 0, -0.95], [0.3, 0, 0])
    group.add(object)
    return object
  })

  const skin = solid('#ff5c7a', 0.32, 0, { emissive: new Color('#ff2850'), emissiveIntensity: 0.25 })
  const dark = solid('#1a0b14', 0.5)
  const bug = new Group()
  const shell = mesh(new SphereGeometry(0.36, 36, 24), skin)
  shell.scale.set(0.85, 1.08, 0.7)
  bug.add(shell)
  bug.add(mesh(new SphereGeometry(0.2, 28, 18), skin, [0, -0.42, 0.02]))
  // The prompt on its back: >_
  bug.add(mesh(new RoundedBoxGeometry(0.17, 0.045, 0.05, 2, 0.015), dark, [-0.07, 0.11, 0.245], [0, 0, -0.75]))
  bug.add(mesh(new RoundedBoxGeometry(0.17, 0.045, 0.05, 2, 0.015), dark, [-0.07, 0.0, 0.25], [0, 0, 0.75]))
  bug.add(mesh(new RoundedBoxGeometry(0.15, 0.045, 0.05, 2, 0.015), dark, [0.11, -0.05, 0.245]))
  for (const side of [-1, 1]) {
    bug.add(mesh(new SphereGeometry(0.055, 14, 10), solid('#ffffff', 0.2), [side * 0.08, -0.47, 0.18]))
    bug.add(mesh(new SphereGeometry(0.028, 10, 8), dark, [side * 0.08, -0.485, 0.225]))
  }
  const legs: Mesh[] = []
  const legGeometry = new CapsuleGeometry(0.026, 0.36, 4, 8)
  legGeometry.translate(0, 0.2, 0)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const leg = mesh(legGeometry, skin, [side * 0.24, 0.17 - i * 0.18, 0])
      leg.userData = { side, base: side * (-0.75 - i * 0.42), i }
      legs.push(leg)
      bug.add(leg)
    }
  }
  const thread = mesh(new CylinderGeometry(0.009, 0.009, 4, 6), glow('#ff9fb1'), [0, 2.3, 0])
  // The thread hangs inside the card and never sticks out over its edge.
  thread.userData.inside = true
  bug.add(thread)
  bug.scale.setScalar(0.98)
  hero.add(bug)
  hero.position.z = -0.2

  return {
    group,
    hero,
    update(t, energy) {
      // Falling with a hesitation in every layer, like the reveal in the game.
      const x = t * 0.42
      const fallen = x - (0.85 * Math.sin(2 * Math.PI * x)) / (2 * Math.PI)
      floors.forEach((object, i) => {
        const y = (((fallen * spacing - i * spacing) % span) + span) % span
        object.position.y = y - span / 2 + 0.1
      })
      legs.forEach((leg) => {
        leg.rotation.z = leg.userData.base + Math.sin(t * 16 + leg.userData.i * 2) * (0.07 + energy * 0.08)
      })
      hero.rotation.set(0.1, Math.sin(t * 0.7) * 0.45, Math.sin(t * 1.1) * 0.06)
    },
  }
}

function sword(): Group {
  const object = new Group()
  const blade = polygon([[-0.07, 0], [0.07, 0], [0.07, 1.62], [0, 1.84], [-0.07, 1.62]])
  const geometry = new ExtrudeGeometry(blade, { depth: 0.02, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 })
  geometry.translate(0, 0, -0.01)
  object.add(mesh(geometry, solid('#eef3fb', 0.2, 0.75)))
  object.add(mesh(new RoundedBoxGeometry(0.44, 0.09, 0.12, 3, 0.04), solid('#ffc45c', 0.3, 0.6), [0, -0.03, 0]))
  object.add(mesh(new CylinderGeometry(0.045, 0.05, 0.28, 12), solid('#5b2415', 0.7), [0, -0.2, 0]))
  object.add(mesh(new SphereGeometry(0.075, 18, 12), solid('#ffc45c', 0.3, 0.6), [0, -0.38, 0]))
  return object
}

/** Keepers of Conflict: two lines of cards and a shield between them. */
function conflict(palette: Palette): World {
  const { group, hero } = start(palette)

  const outline = new Shape()
  outline.moveTo(0, 0.62)
  outline.bezierCurveTo(0.2, 0.5, 0.42, 0.5, 0.56, 0.52)
  outline.bezierCurveTo(0.58, -0.05, 0.42, -0.45, 0, -0.74)
  outline.bezierCurveTo(-0.42, -0.45, -0.58, -0.05, -0.56, 0.52)
  outline.bezierCurveTo(-0.42, 0.5, -0.2, 0.5, 0, 0.62)
  const bevel = { bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 20 }
  const rim = mesh(new ExtrudeGeometry(outline, { depth: 0.1, ...bevel }), solid('#ffc45c', 0.28, 0.6), [0, 0, -0.05])
  const face = mesh(new ExtrudeGeometry(outline, { depth: 0.1, ...bevel }), solid('#23407e', 0.4, 0.15), [0, 0, 0.03])
  face.scale.set(0.83, 0.83, 1)
  const gem = mesh(new OctahedronGeometry(0.21, 0), solid('#7df0ff', 0.12, 0.1, { emissive: new Color('#1fb6e8'), emissiveIntensity: 0.6, flatShading: true }), [0, 0.02, 0.2])
  gem.scale.set(0.8, 1.15, 0.6)
  hero.add(rim, face, gem)
  for (const side of [-1, 1]) {
    const blade = sword()
    blade.position.set(side * 0.56, -0.6, -0.16 - (side + 1) * 0.04)
    blade.rotation.z = side * 0.78
    hero.add(blade)
  }

  const cardGeometry = new RoundedBoxGeometry(0.44, 0.62, 0.03, 2, 0.04)
  const cards = [-1, 1].flatMap((row) =>
    [-3, -2, -1, 0, 1, 2, 3].map((column) => {
      const card = new Group()
      card.add(mesh(cardGeometry, solid(row > 0 ? '#2f55a8' : '#f0b04a', 0.45)))
      card.add(mesh(new OctahedronGeometry(0.1, 0), solid(row > 0 ? '#9ed0ff' : '#7a1c17', 0.3), [0, 0, 0.03]))
      card.position.set(column * 0.56, row * 0.82, -1.7)
      card.rotation.x = row * 0.35
      card.userData = { row, column }
      group.add(card)
      return card
    }),
  )
  const embers = motes('#ffb45c', 44, 0.018, 0.22, 23)
  group.add(embers.object)

  return {
    group,
    hero,
    update(t, energy) {
      embers.update(t)
      cards.forEach((card) => {
        const { row, column } = card.userData as { row: number; column: number }
        const lunge = Math.max(0, Math.sin(t * 1.1 + column * 1.7 + row)) ** 8
        card.position.y = row * (0.86 - lunge * 0.2)
        card.position.z = -1.7 + lunge * 0.35
      })
      gem.rotation.y = t * 1.1
      hero.rotation.set(0.05, Math.sin(t * 0.6) * 0.32, 0)
      hero.position.y = Math.sin(t * 0.9) * 0.035 + energy * 0.03
    },
  }
}

/** Adria: a hotel where every room answers to its guest. */
function hotel(palette: Palette): World {
  const { group, hero } = start(palette)
  group.add(mesh(new SphereGeometry(0.75, 32, 20), glow('#fff0c2'), [0.75, 0.75, -3.6]))
  const hill = solid('#a8481c', 0.9)
  for (const [x, z, s] of [[-1.7, -2.6, 1.5], [1.9, -2.9, 1.7], [0.2, -3.4, 1.9]] as const) {
    const mound = mesh(new SphereGeometry(1, 28, 16), hill, [x, -1.9, z])
    mound.scale.setScalar(s)
    group.add(mound)
  }
  group.add(mesh(new CylinderGeometry(5, 5, 0.1, 48), solid('#7c3413', 0.9), [0, -1.02, -1.8]))

  hero.add(mesh(new RoundedBoxGeometry(1.06, 1.36, 0.6, 3, 0.05), solid('#fff3df', 0.6), [0, 0, 0]))
  hero.add(mesh(new RoundedBoxGeometry(1.18, 0.1, 0.72, 3, 0.03), solid('#d9542b', 0.5), [0, 0.7, 0]))
  hero.add(mesh(new RoundedBoxGeometry(0.28, 0.32, 0.06, 2, 0.02), solid('#7c3413', 0.5), [0, -0.52, 0.3]))
  hero.add(mesh(new RoundedBoxGeometry(0.46, 0.05, 0.24, 2, 0.02), solid('#d9542b', 0.5), [0, -0.33, 0.38]))
  const windowGeometry = new RoundedBoxGeometry(0.17, 0.19, 0.04, 2, 0.02)
  const windows: Mesh<RoundedBoxGeometry, MeshStandardMaterial>[] = []
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 4; column++) {
      const pane = new Mesh(windowGeometry, solid('#4a5d7d', 0.25, 0, { emissive: new Color('#ffb52e'), emissiveIntensity: 0 }))
      pane.position.set(-0.36 + column * 0.24, 0.48 - row * 0.28, 0.3)
      windows.push(pane)
      hero.add(pane)
    }
  }
  const waves = [0.16, 0.29, 0.42].map((radius) => {
    const wave = mesh(new TorusGeometry(radius, 0.03, 8, 28, Math.PI / 2), glow('#ffffff', 0.95), [0, 0.8, 0], [0, 0, Math.PI / 4])
    hero.add(wave)
    return wave
  })
  hero.add(mesh(new SphereGeometry(0.05, 14, 10), glow('#ffffff'), [0, 0.81, 0]))
  const content = new Group()
  content.add(...hero.children)
  content.scale.setScalar(0.94)
  content.position.y = -0.28
  hero.add(content)

  return {
    group,
    hero,
    update(t, energy) {
      windows.forEach((pane, i) => {
        const on = Math.sin(t * 0.7 + i * 2.4) + Math.sin(t * 0.31 + i * 1.3) > 0.1 - energy * 1.4
        const material = pane.material
        material.emissiveIntensity += ((on ? 1.5 : 0) - material.emissiveIntensity) * 0.12
      })
      waves.forEach((wave, i) => {
        ;(wave.material as MeshBasicMaterial).opacity = 0.25 + 0.7 * Math.max(0, Math.sin(t * 2.6 - i * 0.9))
      })
      hero.rotation.set(0.1, -0.38 + Math.sin(t * 0.45) * 0.3, 0)
    },
  }
}

/** Ghost Haunter: every orb a little bigger than the last one. */
function haunting(palette: Palette): World {
  const { group, hero } = start(palette)

  const profile = [
    [0.0, 0.62], [0.16, 0.6], [0.3, 0.52], [0.4, 0.38], [0.44, 0.18], [0.45, -0.05], [0.47, -0.3], [0.52, -0.55],
  ].map(([x, y]) => new Vector2(x, y))
  const bodyGeometry = new LatheGeometry(profile, 48)
  const body = mesh(bodyGeometry, solid('#fdfbff', 0.4, 0, { side: DoubleSide, emissive: new Color('#8a6cff'), emissiveIntensity: 0.22 }))
  const rest = (bodyGeometry.getAttribute('position').array as Float32Array).slice()
  hero.add(body)
  const ink = solid('#23114d', 0.25)
  for (const side of [-1, 1]) {
    const eye = mesh(new SphereGeometry(0.075, 20, 14), ink, [side * 0.15, 0.24, 0.4])
    eye.scale.set(0.85, 1.35, 0.5)
    hero.add(eye)
    hero.add(mesh(new SphereGeometry(0.05, 14, 10), solid('#ffa3cf', 0.6), [side * 0.26, 0.1, 0.36]))
    const arm = mesh(new CapsuleGeometry(0.085, 0.16, 6, 14), solid('#fdfbff', 0.4), [side * 0.5, 0.0, 0.12], [0, 0, side * 0.9])
    hero.add(arm)
  }
  const mouth = mesh(new SphereGeometry(0.055, 16, 12), ink, [0, 0.08, 0.43])
  mouth.scale.set(0.8, 1.1, 0.5)
  hero.add(mouth)

  const orbs = Array.from({ length: 9 }, (_, i) => {
    const orb = mesh(new SphereGeometry(0.045 + i * 0.017, 20, 14), solid('#ffe98a', 0.25, 0, { emissive: new Color('#ffb400'), emissiveIntensity: 0.75 }))
    group.add(orb)
    return orb
  })
  for (const [x, z, h] of [[-0.95, -1.7, 0.6], [0.9, -2.1, 0.75], [-0.1, -2.7, 0.55], [2.1, -1.9, 0.6], [-2.2, -2.3, 0.7]] as const) {
    const stone = mesh(new CapsuleGeometry(0.24, h, 6, 20), solid('#4a3591', 0.8), [x, -1.05, z])
    stone.scale.z = 0.4
    group.add(stone)
  }
  group.add(mesh(new CylinderGeometry(5, 5, 0.1, 48), solid('#331b70', 0.9), [0, -1.25, -1.8]))
  const wisps = motes('#d9ccff', 34, 0.018, 0.12, 31)
  group.add(wisps.object)

  return {
    group,
    hero,
    update(t, energy) {
      wisps.update(t)
      const position = bodyGeometry.getAttribute('position')
      for (let i = 0; i < position.count; i++) {
        const x = rest[i * 3]!
        const y = rest[i * 3 + 1]!
        const z = rest[i * 3 + 2]!
        const low = Math.max(0, -y) * 1.5
        const angle = Math.atan2(z, x)
        position.setY(i, y + Math.sin(angle * 6 + t * 3) * 0.075 * low)
      }
      position.needsUpdate = true
      bodyGeometry.computeVertexNormals()
      orbs.forEach((orb, i) => {
        const angle = t * (0.5 + energy * 0.4) + i * 0.68
        orb.position.set(Math.cos(angle) * 0.92, -0.55 + i * 0.16 + Math.sin(t + i) * 0.03, Math.sin(angle) * 0.9 - 1.0)
      })
      hero.position.y = Math.sin(t * 1.2) * 0.08
      hero.rotation.set(0.05, Math.sin(t * 0.6) * 0.4, Math.sin(t * 0.8) * 0.07)
    },
  }
}

const builders: Record<string, (palette: Palette) => World> = {
  'qhse-platform': qhse,
  howestprime: cinema,
  'freeze-or-sneeze': clinic,
  'edge-case': stack,
  'keepers-of-conflict': conflict,
  adria: hotel,
  'ghost-haunter-incremental': haunting,
}

export function hasWorld(slug: string): boolean {
  return slug in builders
}

export function buildWorld(slug: string): World {
  const world = (builders[slug] ?? qhse)(paletteFor(slug))
  // Everything lives in one wrapper around `hero`, so callers can move it
  // without fighting the world's own animation.
  world.update(0, 0)
  return world
}

/** Frees every geometry and material below an object. */
export function disposeTree(root: Object3D): void {
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
    materials.forEach((material) => material.dispose())
    if (object instanceof InstancedMesh) object.dispose()
  })
}

