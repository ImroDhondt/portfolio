/**
 * Photographs every 3D project card, one picture per language, for the hand on
 * the home page. The pictures stand in until the 3D version is ready.
 *
 * Start `npm run dev -- --port 5300` first, then run `node scripts/hand-sprites.mjs`.
 * Needs Playwright with Chromium.
 */
import { createRequire } from 'node:module'
import { writeFile } from 'node:fs/promises'

const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)('playwright')
const url = process.env.DEV_URL ?? 'http://localhost:5300'

const browser = await chromium.launch()
const page = await browser.newPage({ reducedMotion: 'reduce' })
await page.goto(`${url}/en/contact`)
const shots = await page.evaluate(async () => {
  const [{ Hand }, { featuredProjects }, { archiveEntry }] = await Promise.all([
    import('/src/three/hand.ts'),
    import('/src/data/projects/index.ts'),
    import('/src/data/archive.ts'),
  ])
  await document.fonts.load('750 40px "Archivo Variable"')
  await document.fonts.load('600 36px "Archivo Variable"')
  const result = []
  for (const locale of ['en', 'nl']) {
    for (const project of featuredProjects) {
      const canvas = document.createElement('canvas')
      // 220 pixels per unit; the camera sees 4.02 units.
      canvas.style.cssText = 'position:fixed;left:0;top:0;width:884px;height:884px'
      document.body.append(canvas)
      const cards = [{ slug: project.slug, title: project.title, kind: archiveEntry(project.slug).kind[locale] }]
      const hand = await Hand.portrait(canvas, cards)
      const out = document.createElement('canvas')
      out.width = 456
      out.height = 646
      out.getContext('2d').drawImage(canvas, 442 - 228, 442 - 323, 456, 646, 0, 0, 456, 646)
      result.push({ name: `${project.slug}/hand-${locale}`, data: out.toDataURL('image/webp', 0.84).split(',')[1] })
      hand.destroy()
      canvas.remove()
    }
  }
  return result
})
for (const { name, data } of shots) await writeFile(`public/art/${name}.webp`, Buffer.from(data, 'base64'))
console.log(`wrote ${shots.length} pictures`)
await browser.close()
