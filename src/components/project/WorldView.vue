<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { hasWebGL } from '@/three/support'
import type { WorldHandle } from '@/three/worldStage'

/**
 * A project's 3D world, drawn over the flat motif in its slot. The motif is
 * what shows while three.js loads, and what stays when there is no WebGL.
 */
const props = defineProps<{ slug: string; hovered?: boolean }>()

const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
let handle: WorldHandle | undefined
let gone = false
let waiting: IntersectionObserver | undefined

async function load() {
  const { mountWorld } = await import('@/three/worldStage')
  if (gone || !canvas.value) return
  handle = mountWorld(canvas.value, props.slug)
  ready.value = true
}

function onMove(event: PointerEvent) {
  const box = root.value!.getBoundingClientRect()
  handle?.look(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1)
}

onMounted(() => {
  if (!hasWebGL()) return
  // Nothing 3D is downloaded for worlds that never come near the screen.
  waiting = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      waiting?.disconnect()
      load().catch(() => (ready.value = false))
    },
    { rootMargin: '400px' },
  )
  waiting.observe(root.value!)
})

watch(() => props.hovered, (value) => handle?.hover(Boolean(value)))

onBeforeUnmount(() => {
  gone = true
  waiting?.disconnect()
  handle?.destroy()
})
</script>

<template>
  <div
    ref="root"
    class="world"
    aria-hidden="true"
    @pointermove="onMove"
    @pointerenter="handle?.hover(true)"
    @pointerleave="handle?.hover(false)"
  >
    <div class="world__fallback"><slot /></div>
    <canvas ref="canvas" class="world__canvas" :class="{ 'world__canvas--ready': ready }"></canvas>
  </div>
</template>

<style scoped>
.world {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.world__fallback {
  position: absolute;
  inset: var(--space-5);
}

.world__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 500ms ease;
}

.world__canvas--ready {
  opacity: 1;
}
</style>
