/**
 * Whether the browser can give us a WebGL2 context without a serious slowdown,
 * so not one that is drawn by the processor. Checked once.
 */
let supported: boolean | undefined

export function hasWebGL(): boolean {
  if (supported === undefined) {
    try {
      const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
      const info = probe?.getExtension('WEBGL_debug_renderer_info')
      const name = String(info ? probe?.getParameter(info.UNMASKED_RENDERER_WEBGL) : '')
      supported = probe !== null && !/swiftshader|llvmpipe|basic render|software/i.test(name)
      probe?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      supported = false
    }
  }
  return supported
}

/** Lets the browser draw and answer input between two steps of heavy work. */
export function breathe(): Promise<void> {
  return new Promise((resolve) => {
    if (document.hidden) setTimeout(resolve, 0)
    else requestAnimationFrame(() => setTimeout(resolve, 0))
  })
}

let calm: Promise<void> | undefined

/**
 * Resolves once the first page has loaded, has played its entrance and the
 * browser has a moment to spare. Everything that is only decoration waits for it.
 */
export function whenCalm(): Promise<void> {
  calm ??= (async () => {
    if (document.readyState !== 'complete') {
      await new Promise((resolve) => window.addEventListener('load', resolve, { once: true }))
    }
    await new Promise((resolve) => setTimeout(resolve, 1400))
    if ('requestIdleCallback' in window) await new Promise((resolve) => requestIdleCallback(resolve, { timeout: 2500 }))
  })()
  return calm
}

export function prefersStill(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Frame-rate independent smoothing towards a target. */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return target + (current - target) * Math.exp(-lambda * dt)
}

/** Seconds since the previous call. */
export class Ticker {
  private last = performance.now()

  getDelta(): number {
    const now = performance.now()
    const delta = (now - this.last) / 1000
    this.last = now
    return delta
  }
}

const ACCENTS: Record<string, string> = {
  'edge-case': '#ff6f8a',
  'keepers-of-conflict': '#ffc45c',
  'qhse-platform': '#51e3d1',
  howestprime: '#7aa2f7',
  'freeze-or-sneeze': '#8fd9ff',
  adria: '#f2cc60',
  'ghost-haunter-incremental': '#b7a6ff',
}

/** The `--motif-*` colours of tokens.css, for use inside WebGL. */
export function accentFor(slug: string): string {
  return ACCENTS[slug] ?? '#51e3d1'
}
