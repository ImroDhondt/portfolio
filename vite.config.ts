import { fileURLToPath, URL } from 'node:url'
// `vitest/config` re-exports Vite's defineConfig with the `test` block typed.
import { defineConfig, type Plugin } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

/**
 * p5 fetches translations of its developer messages from a CDN as soon as it
 * is imported. Visitors have no use for them, so the build leaves that out.
 */
function quietP5(): Plugin {
  const start = 'let translationPromise = new Promise('
  return {
    name: 'quiet-p5',
    apply: 'build',
    transform(code) {
      if (!code.includes('cdn.jsdelivr.net/npm/p5@') || !code.includes(start)) return
      return { code: code.replace(start, 'let translationPromise = Promise.resolve() || new Promise('), map: null }
    },
  }
}

export default defineConfig({
  // Custom domain on GitHub Pages serves the site from the domain root.
  base: '/',
  // Marks p5 as a release build, which leaves out its developer messages.
  define: { IS_MINIFIED: 'true' },
  plugins: [vue(), quietP5()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // scripts/postbuild.mjs reads the manifest and removes it.
  build: { manifest: true },
  test: {
    environment: 'happy-dom',
    include: ['tests/**/*.spec.ts'],
  },
})
