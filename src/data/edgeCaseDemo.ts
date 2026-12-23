/**
 * The example round from the home page of Edge Case. The prompt is not in the
 * game itself, so playing it here spoils nothing.
 */
export interface DemoTier {
  name: string
  points: number
  color: string
}

/** Shallow to deep, the order the bug falls through them. */
export const DEMO_TIERS: DemoTier[] = [
  { name: 'Hello World', points: 10, color: '#c9d3de' },
  { name: 'Copy-Paste', points: 15, color: '#f2c84b' },
  { name: 'Junior', points: 30, color: '#3ddc97' },
  { name: 'Senior', points: 60, color: '#4ea3ff' },
  { name: 'Root Access', points: 85, color: '#b07cff' },
  { name: 'Zero-Day', points: 100, color: '#ff4d5e' },
]

/** `depth` is the tier an answer lands in, 1 to 6. */
export const DEMO_ANSWERS = [
  { label: 'Tab', depth: 3 },
  { label: 'Compose', depth: 6 },
  { label: 'Enter', depth: 1 },
  { label: 'SysRq', depth: 5 },
  { label: 'Escape', depth: 2 },
  { label: 'Scroll Lock', depth: 4 },
]

const LAYER_MS = 680
const HESITATION = 0.92

export function dropDuration(depth: number): number {
  return depth * LAYER_MS
}

/** Depth after `ms`, measured in layers. The bug almost stops in every one. */
export function dropPosition(ms: number, depth: number): number {
  if (ms <= 0) return 0
  if (ms >= dropDuration(depth)) return depth
  const x = ms / LAYER_MS
  return x - (HESITATION * Math.sin(2 * Math.PI * x)) / (2 * Math.PI)
}
