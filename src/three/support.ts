/** Whether the browser can give us a WebGL2 context. Checked once. */
let supported: boolean | undefined

export function hasWebGL(): boolean {
  if (supported === undefined) {
    try {
      const probe = document.createElement('canvas').getContext('webgl2')
      supported = probe !== null
      probe?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      supported = false
    }
  }
  return supported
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
