/**
 * Post-build steps for a static host.
 *
 * 1. Copy index.html to 404.html so GitHub Pages serves the SPA for any URL
 *    the router knows but the build did not pre-render.
 * 2. Pre-render index.html at every known route. Without this, a static host
 *    answers deep links through the 404 fallback, which renders correctly but
 *    responds with HTTP 404 and keeps crawlers out. Each copy also asks for the
 *    code, styles and pictures of its own page right away, which saves a round
 *    trip or two before the page shows.
 * 3. Write a sitemap and a robots.txt entry for the site's own domain.
 *    SITE_URL overrides the default, which is useful for a staging host.
 */
import { copyFile, mkdir, readFile, rm, writeFile, appendFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const dist = resolve(process.cwd(), 'dist')
const DEFAULT_SITE_URL = 'https://imrodhondt.be'

const locales = ['en', 'nl']
// The notes section is not linked in the navigation yet, so it stays out of
// the sitemap until the first real note is published.
const paths = ['', '/projects', '/about', '/skills', '/contact']

const projectSlugs = [
  'qhse-platform',
  'howestprime',
  'freeze-or-sneeze',
  'edge-case',
  'keepers-of-conflict',
  'adria',
  'ghost-haunter-incremental',
]

await copyFile(resolve(dist, 'index.html'), resolve(dist, '404.html'))
console.log('postbuild: wrote dist/404.html')

/** Every route the router serves, relative to the site root. */
function routePaths() {
  const all = []
  for (const locale of locales) {
    for (const path of paths) all.push(`/${locale}${path}`)
    for (const slug of projectSlugs) all.push(`/${locale}/projects/${slug}`)
  }
  return all
}

const shell = await readFile(resolve(dist, 'index.html'), 'utf8')
const manifest = JSON.parse(await readFile(resolve(dist, '.vite/manifest.json'), 'utf8'))
await rm(resolve(dist, '.vite'), { recursive: true })

const font = Object.entries(manifest).find(([name]) => name.endsWith('archivo-latin-wdth-normal.woff2'))[1].file
const views = { '/projects': 'ProjectsView', '/about': 'AboutView', '/skills': 'SkillsView', '/contact': 'ContactView' }

function hints(route) {
  const [, locale, ...rest] = route.split('/')
  const tags = [`<link rel="preload" href="/${font}" as="font" type="font/woff2" crossorigin>`]
  if (!rest.length) {
    tags.push(`<link rel="preload" href="/art/edge-case/hand-${locale}.webp" as="image" fetchpriority="high">`)
    return tags
  }
  const view = rest.length > 1 ? 'ProjectDetailView' : views[`/${rest[0]}`]
  const scripts = new Set()
  const styles = new Set()
  const collect = (name) => {
    const chunk = manifest[name]
    if (chunk.isEntry || scripts.has(chunk.file)) return
    scripts.add(chunk.file)
    chunk.css?.forEach((file) => styles.add(file))
    chunk.imports?.forEach(collect)
  }
  collect(`src/views/${view}.vue`)
  for (const file of scripts) tags.push(`<link rel="modulepreload" crossorigin href="/${file}">`)
  for (const file of styles) tags.push(`<link rel="stylesheet" crossorigin href="/${file}">`)
  return tags
}

for (const route of routePaths()) {
  const target = resolve(dist, `.${route}`, 'index.html')
  await mkdir(dirname(target), { recursive: true })
  const html = shell.replace('</title>', `</title>\n    ${hints(route).join('\n    ')}`).replace('<html lang="en">', `<html lang="${route.slice(1, 3)}">`)
  await writeFile(target, html, 'utf8')
}
console.log(`postbuild: pre-rendered ${routePaths().length} routes`)

const siteUrl = (process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '')

// Trailing slashes match what the static host actually serves, so a crawler
// reaches every URL directly instead of through a 301.
const urls = routePaths().map((route) => `${siteUrl}${route}/`)

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`

await writeFile(resolve(dist, 'sitemap.xml'), sitemap, 'utf8')
await appendFile(resolve(dist, 'robots.txt'), `\nSitemap: ${siteUrl}/sitemap.xml\n`, 'utf8')
console.log(`postbuild: wrote dist/sitemap.xml with ${urls.length} URLs`)
