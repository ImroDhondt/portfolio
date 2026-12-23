<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { hasWebGL, whenCalm } from '@/three/support'
import type { ArtHandle } from '@/three/artStage'

/**
 * A project's artwork. It fills its positioned parent like `object-fit: cover`.
 *
 * A normal image is always there; WebGL adds depth on top when it can. The
 * pointer is tracked on the closest `[data-art-area]`, or on the art itself.
 */
const props = withDefaults(
  defineProps<{
    slug: string
    /** `wide` for full-width scenes, `small` for cards. */
    size?: 'wide' | 'small'
    hovered?: boolean
    /** Push into the picture, 0 to 1. Drive it from scroll. */
    zoom?: number
    /** Focus of the crop, 0 to 1 from the left and from the bottom. */
    focus?: [number, number]
    /** Leave empty when the art is decorative. */
    alt?: string
    eager?: boolean
  }>(),
  { size: 'small', focus: () => [0.5, 0.5], alt: '', zoom: 0 },
)

const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
const base = computed(() => `${import.meta.env.BASE_URL}art/${props.slug}/`)
const position = computed(() => `${props.focus[0] * 100}% ${(1 - props.focus[1]) * 100}%`)
const abort = new AbortController()
let handle: ArtHandle | undefined
let waiting: IntersectionObserver | undefined

async function load() {
  // The still picture is there already; depth can wait until the page is calm.
  await whenCalm()
  if (abort.signal.aborted) return
  const { mountArt } = await import('@/three/artStage')
  if (abort.signal.aborted || !canvas.value) return
  handle = mountArt(canvas.value, {
    base: base.value,
    size: props.size,
    focus: props.focus,
    onReady: () => (ready.value = true),
  })
  handle?.zoom(props.zoom)
}

onMounted(() => {
  if (!hasWebGL()) return
  const area = root.value!.closest<HTMLElement>('[data-art-area]') ?? root.value!
  const { signal } = abort
  area.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return
      const box = area.getBoundingClientRect()
      handle?.look(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1)
    },
    { signal, passive: true },
  )
  area.addEventListener('pointerenter', () => handle?.hover(true), { signal })
  area.addEventListener('pointerleave', () => handle?.hover(false), { signal })
  waiting = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      waiting?.disconnect()
      load().catch(() => undefined)
    },
    { rootMargin: '150px' },
  )
  waiting.observe(root.value!)
})

watch(() => props.hovered, (value) => handle?.hover(Boolean(value)))
watch(() => props.zoom, (value) => handle?.zoom(value))

onBeforeUnmount(() => {
  abort.abort()
  waiting?.disconnect()
  handle?.destroy()
})
</script>

<template>
  <div ref="root" class="art" :aria-hidden="alt ? undefined : true">
    <img
      class="art__still"
      :src="`${base}full.webp`"
      :alt="alt"
      width="1600"
      height="900"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : undefined"
      decoding="async"
      :style="{ objectPosition: position }"
    />
    <canvas ref="canvas" class="art__depth" :class="{ 'art__depth--ready': ready }" aria-hidden="true"></canvas>
  </div>
</template>

<style scoped>
.art {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background-color: var(--bg-elevated);
}

.art__still,
.art__depth {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.art__still {
  object-fit: cover;
}

.art__depth {
  opacity: 0;
  transition: opacity 600ms ease;
}

.art__depth--ready {
  opacity: 1;
}
</style>
