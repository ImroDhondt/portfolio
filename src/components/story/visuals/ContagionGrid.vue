<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { prefersStill, useOnScreen } from '../scene'

/**
 * A small neighbour grid at work. Every dot only compares itself with the
 * dots in the cells around it; the counters show what that saves here.
 */
interface Dot {
  x: number
  y: number
  vx: number
  vy: number
  /** Seconds left of being ill. */
  ill: number
  /** Seconds left of being immune. */
  safe: number
}

const ILL = '#a5e65a'

const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const near = ref(0)
const all = ref(0)

let dots: Dot[] = []
let context: CanvasRenderingContext2D
let width = 0
let height = 0
let cell = 90
let frame = 0
let last = 0
let counted = 0
let hue = '#8fd9ff'
let pointer: { x: number; y: number } | null = null
let resize: ResizeObserver | undefined

function fill() {
  const box = canvas.value!
  const ratio = Math.min(window.devicePixelRatio, 2)
  width = box.clientWidth
  height = box.clientHeight
  box.width = width * ratio
  box.height = height * ratio
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  cell = width < 600 ? 62 : 96
  const count = Math.min(150, Math.round((width * height) / (width < 600 ? 3800 : 6400)))
  dots = Array.from({ length: count }, (_, i) => ({
    x: ((i * 0.7549) % 1) * width,
    y: ((i * 0.5698 + 0.13) % 1) * height,
    vx: Math.cos(i * 2.4) * 22,
    vy: Math.sin(i * 2.4) * 22,
    ill: i === 7 || i === 40 ? 5 : 0,
    safe: 0,
  }))
  all.value = (count * (count - 1)) / 2
  counted = -1000
  step(0)
  draw()
}

const cellOf = (value: number) => Math.floor(value / cell)

function step(dt: number) {
  const grid = new Map<number, Dot[]>()
  for (const dot of dots) {
    dot.x += dot.vx * dt
    dot.y += dot.vy * dt
    if (dot.x < 8 || dot.x > width - 8) dot.vx = Math.abs(dot.vx) * (dot.x < 8 ? 1 : -1)
    if (dot.y < 8 || dot.y > height - 8) dot.vy = Math.abs(dot.vy) * (dot.y < 8 ? 1 : -1)
    if (dot.ill > 0 && (dot.ill -= dt) <= 0) dot.safe = 5
    else if (dot.safe > 0) dot.safe -= dt
    const key = cellOf(dot.x) + cellOf(dot.y) * 1000
    const list = grid.get(key)
    if (list) list.push(dot)
    else grid.set(key, [dot])
  }
  let checks = 0
  for (const dot of dots) {
    for (let y = cellOf(dot.y) - 1; y <= cellOf(dot.y) + 1; y++) {
      for (let x = cellOf(dot.x) - 1; x <= cellOf(dot.x) + 1; x++) {
        for (const other of grid.get(x + y * 1000) ?? []) {
          if (other === dot) continue
          checks++
          if (dot.ill <= 0 || other.ill > 0 || other.safe > 0) continue
          const close = Math.hypot(other.x - dot.x, other.y - dot.y) < cell * 0.46
          if (close && Math.random() < dt * 0.55) other.ill = 6
        }
      }
    }
  }
  // Someone always carries it, so the drawing never runs dry.
  if (dt && !dots.some((dot) => dot.ill > 0)) dots[Math.floor(Math.random() * dots.length)]!.ill = 6
  const now = performance.now()
  if (now - counted > 400) {
    counted = now
    near.value = checks / 2
  }
}

function disc(x: number, y: number, radius: number) {
  context.beginPath()
  context.arc(x, y, radius, 0, 7)
  context.fill()
}

/** Lights up the nine cells that count as "near". */
function glow(x: number, y: number, colour: string, alpha: number) {
  context.globalAlpha = alpha
  context.fillStyle = colour
  context.fillRect((cellOf(x) - 1) * cell + 1, (cellOf(y) - 1) * cell + 1, cell * 3 - 2, cell * 3 - 2)
}

function draw() {
  context.clearRect(0, 0, width, height)
  const ill = dots.filter((dot) => dot.ill > 0)
  for (const dot of ill) glow(dot.x, dot.y, ILL, 0.035)
  if (pointer) glow(pointer.x, pointer.y, hue, 0.16)
  context.globalAlpha = 0.24
  context.strokeStyle = hue
  context.lineWidth = 1
  context.beginPath()
  for (let x = cell; x < width; x += cell) context.rect(x, -1, 0, height + 2)
  for (let y = cell; y < height; y += cell) context.rect(-1, y, width + 2, 0)
  context.stroke()

  context.globalAlpha = 0.2
  context.fillStyle = ILL
  for (const dot of ill) disc(dot.x, dot.y, cell * 0.46)
  const size = cell * 0.105
  for (const dot of dots) {
    context.globalAlpha = dot.safe > 0 ? 0.45 : 1
    context.fillStyle = dot.ill > 0 ? ILL : hue
    disc(dot.x, dot.y, dot.ill > 0 ? size * 1.45 : size)
  }
  context.globalAlpha = 1
}

function tick(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05)
  last = now
  step(dt)
  draw()
  frame = requestAnimationFrame(tick)
}

function infect(event: MouseEvent) {
  const box = canvas.value!.getBoundingClientRect()
  const away = (dot: Dot) => Math.hypot(dot.x - event.clientX + box.left, dot.y - event.clientY + box.top)
  const closest = dots.reduce((best, dot) => (away(dot) < away(best) ? dot : best))
  closest.ill = 6
  closest.safe = 0
  draw()
}

function hover(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  const box = canvas.value!.getBoundingClientRect()
  pointer = { x: event.clientX - box.left, y: event.clientY - box.top }
}

useOnScreen(root, (seen) => {
  cancelAnimationFrame(frame)
  if (!seen || prefersStill()) return
  last = performance.now()
  frame = requestAnimationFrame(tick)
})

onMounted(() => {
  const got = canvas.value!.getContext('2d')
  if (!got) return
  context = got
  // The canvas carries the project colour as its text colour.
  hue = getComputedStyle(canvas.value!).color
  resize = new ResizeObserver(() => {
    if (canvas.value!.clientWidth !== width) fill()
  })
  resize.observe(canvas.value!)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  resize?.disconnect()
})
</script>

<template>
  <div ref="root" class="ward">
    <canvas
      ref="canvas"
      class="ward__field"
      role="img"
      :aria-label="t('story.contagion.label')"
      @click="infect"
      @pointermove="hover"
      @pointerleave="pointer = null"
    ></canvas>
    <dl class="ward__counts">
      <div>
        <dt>{{ t('story.contagion.all') }}</dt>
        <dd>{{ t('story.contagion.checks', { n: all }) }}</dd>
      </div>
      <div class="ward__near">
        <dt>{{ t('story.contagion.near') }}</dt>
        <dd>{{ t('story.contagion.checks', { n: near }) }}</dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.ward__field {
  display: block;
  width: 100%;
  height: clamp(380px, 62svh, 640px);
  border-radius: clamp(24px, 3.4vw, 48px);
  background-color: #082329;
  color: var(--hue);
  cursor: crosshair;
}

.ward__counts {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-4) var(--space-7);
  margin-top: var(--space-5);
}

.ward__counts dt {
  font-weight: 600;
  color: var(--text-soft);
}

.ward__counts dd {
  margin: 0;
  font-size: clamp(1.8rem, 1rem + 3.2vw, 4.2rem);
  font-weight: 800;
  font-stretch: 120%;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.04em;
  line-height: 1.1;
  color: var(--muted);
}

.ward__near dd {
  color: var(--hue);
}
</style>
