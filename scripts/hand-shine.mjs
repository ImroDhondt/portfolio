/**
 * Bakes the light of a small studio onto a metal and a glass ball. The 3D cards
 * look their shine up in these pictures (a "matcap") instead of calculating it.
 *
 * Start `npm run dev -- --port 5300` first. Run this before hand-sprites.mjs.
 */
import { createRequire } from 'node:module'
import { writeFile } from 'node:fs/promises'

const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)('playwright')
const url = process.env.DEV_URL ?? 'http://localhost:5300'
const browser = await chromium.launch()
const page = await browser.newPage()
await page.goto(`${url}/en/contact`)
// Vite serves its own copy of three under this path once the hand was imported.
const balls = await page.evaluate(async () => {
  const source = await (await fetch('/src/three/hand.ts')).text()
  const T = await import(source.match(/from "([^"]*\/three\.js[^"]*)"/)[1])
  const { RoomEnvironment } = await import('/node_modules/three/examples/jsm/environments/RoomEnvironment.js')
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(256, 256, false)
  renderer.toneMapping = T.NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new T.Scene()
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.5
  const sun = new T.DirectionalLight('#fff6e6', 2.4)
  sun.position.set(-2.5, 4, 6)
  const ball = new T.Mesh(new T.SphereGeometry(1, 96, 64))
  scene.add(new T.HemisphereLight('#ffffff', '#3b5560', 1.3), sun, ball)
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10)
  camera.position.z = 5
  const shots = {}
  for (const [name, options] of Object.entries({
    metal: { roughness: 0.27, metalness: 0.82 },
    glass: { roughness: 0.12, metalness: 0.1 },
  })) {
    ball.material = new T.MeshStandardMaterial({ color: '#ffffff', ...options })
    renderer.render(scene, camera)
    const out = document.createElement('canvas')
    out.width = out.height = 256
    const context = out.getContext('2d')
    // Fill the corners, so the rim of the ball does not pick up black.
    context.filter = 'blur(6px)'
    context.drawImage(renderer.domElement, -6, -6, 268, 268)
    context.filter = 'none'
    context.drawImage(renderer.domElement, 0, 0)
    shots[name] = out.toDataURL('image/webp', 0.9).split(',')[1]
  }
  return shots
})
for (const [name, data] of Object.entries(balls)) await writeFile(`public/art/shine-${name}.webp`, Buffer.from(data, 'base64'))
await browser.close()
