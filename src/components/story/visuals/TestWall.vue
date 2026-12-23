<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useProgress } from '../scene'

/** One square per unit test, filled in as the reader scrolls. */
const TESTS = 457

const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const progress = useProgress(root, 'top 85%', 'center 45%')
let resize: ResizeObserver | undefined

function draw() {
  const box = canvas.value
  const context = box?.getContext('2d')
  if (!box || !context) return
  const ratio = Math.min(window.devicePixelRatio, 2)
  const width = box.clientWidth
  const height = box.clientHeight
  box.width = width * ratio
  box.height = height * ratio
  context.scale(ratio, ratio)
  // The largest square that still fits them all.
  let columns = 1
  while (Math.ceil(TESTS / columns) * (width / columns) > height) columns++
  const cell = width / columns
  const size = cell * 0.76
  context.fillStyle = context.strokeStyle = '#06181b'
  context.lineWidth = 1.5
  for (let i = 0; i < TESTS; i++) {
    const x = (i % columns) * cell
    const y = Math.floor(i / columns) * cell
    // Squares fill in from left to right, in a slant.
    const turn = ((i % columns) / columns) * 0.68 + (Math.floor(i / columns) / columns) * 0.14
    context.beginPath()
    context.roundRect(x + 1, y + 1, size, size, size * 0.2)
    if (progress.value > turn) {
      context.fill()
      context.beginPath()
      context.strokeStyle = '#8fd9ff'
      context.lineWidth = Math.max(1.6, size * 0.11)
      context.moveTo(x + 1 + size * 0.27, y + 1 + size * 0.53)
      context.lineTo(x + 1 + size * 0.44, y + 1 + size * 0.7)
      context.lineTo(x + 1 + size * 0.74, y + 1 + size * 0.32)
      context.stroke()
      context.strokeStyle = '#06181b'
      context.lineWidth = 1.5
    } else {
      context.globalAlpha = 0.4
      context.stroke()
      context.globalAlpha = 1
    }
  }
}

watch(progress, draw)
onMounted(() => {
  resize = new ResizeObserver(draw)
  resize.observe(canvas.value!)
})
onBeforeUnmount(() => resize?.disconnect())
</script>

<template>
  <div ref="root" class="wall" aria-hidden="true"><canvas ref="canvas"></canvas></div>
</template>

<style scoped>
.wall canvas {
  display: block;
  width: 100%;
  height: clamp(300px, 36vw, 560px);
}
</style>
