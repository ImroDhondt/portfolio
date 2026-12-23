<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocale } from '@/composables/useLocale'
import { archiveEntry } from '@/data/archive'
import { featuredProjects } from '@/data/projects'
import { fanFor, placeFor, type Fan } from '@/three/fan'
import { hasWebGL, prefersStill, whenCalm } from '@/three/support'
import type { Hand } from '@/three/hand'

gsap.registerPlugin(ScrollTrigger)

/**
 * Every featured project as a card in a hand. The hand starts as pictures, so
 * it is there with the first paint. The 3D version is built once the page is
 * calm and takes over in the same spot; a device that is too slow for it keeps
 * the pictures. The caption is the accessible part.
 */
const { t } = useI18n()
const { text, routeTo, locale } = useLocale()
const router = useRouter()

const root = ref<HTMLElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const base = import.meta.env.BASE_URL
const count = featuredProjects.length
const active = ref(Math.floor(count / 2))
const project = computed(() => featuredProjects[active.value]!)
/** 0: pictures. 1: 3D fades in. 2: only 3D. */
const phase = ref(0)
const fan = shallowRef<Fan>({ spacing: 1.4, compact: false })

let hand: Hand | undefined
let trigger: ScrollTrigger | undefined
let resize: ResizeObserver | undefined
let swap = 0
let gone = false

const FLAT_KEY = 'portfolio.flat-hand'

function flatOnly(): boolean {
  try {
    if (sessionStorage.getItem(FLAT_KEY)) return true
  } catch {
    // Without storage the check simply runs again.
  }
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return Boolean(connection?.saveData) || !hasWebGL()
}

function cardTexts() {
  return featuredProjects.map((item) => ({
    slug: item.slug,
    title: item.title,
    kind: text(archiveEntry(item.slug).kind),
  }))
}

function open(index: number) {
  void router.push(routeTo('project', { slug: featuredProjects[index]!.slug }))
}

function step(by: number) {
  active.value = (active.value + by + count) % count
}

/** The same place as in 3D: one world unit is `--u`. */
function place(index: number) {
  const { x, y, z, turn, tilt } = placeFor(index, active.value, count, fan.value)
  const u = (value: number) => `calc(var(--u) * ${value.toFixed(4)})`
  return {
    zIndex: count - Math.abs(index - active.value),
    transform: `translate3d(${u(x)}, ${u(-y)}, ${u(z)}) rotateY(${turn}rad) rotateZ(${-tilt}rad)`,
    '--late': Math.abs(index - Math.floor(count / 2)),
  }
}

/* The pictures answer to the same gestures as the 3D cards. */
let drag: { x: number; from: number; moved: boolean } | undefined

function onDown(event: PointerEvent) {
  drag = { x: event.clientX, from: active.value, moved: false }
}

function onMove(event: PointerEvent) {
  // Without a button or finger down this is a mouse passing by.
  if (!drag || !event.buttons || !fan.value.compact) return
  const dx = event.clientX - drag.x
  if (Math.abs(dx) > 8) drag.moved = true
  if (drag.moved) active.value = Math.min(Math.max(Math.round(drag.from - dx / 90), 0), count - 1)
}

function onPicture(index: number) {
  if (drag?.moved) return
  if (index === active.value) open(index)
  else active.value = index
}

function backToPictures() {
  window.clearTimeout(swap)
  phase.value = 0
  hand?.destroy()
  hand = undefined
}

async function goDeep() {
  if (flatOnly()) return
  await whenCalm()
  if (gone) return
  const [module] = await Promise.all([
    import('@/three/hand'),
    // The name plates are painted with the site's own typeface.
    document.fonts.load('750 40px "Archivo Variable"').catch(() => undefined),
  ])
  if (gone || !canvas.value) return
  hand = await module.Hand.create(
    canvas.value,
    {
      cards: cardTexts(),
      active: active.value,
      onActive: (index) => (active.value = index),
      onOpen: open,
      onSlow: () => {
        backToPictures()
        try {
          sessionStorage.setItem(FLAT_KEY, '1')
        } catch {
          // Then the next visit to this page finds out again.
        }
      },
    },
    () => gone,
  )
  if (!hand) return
  // Things may have changed while the cards were being built.
  hand.setActive(active.value)
  hand.setText(cardTexts())
  phase.value = 1
  swap = window.setTimeout(() => (phase.value = 2), 450)
  if (prefersStill()) return
  trigger = ScrollTrigger.create({
    trigger: root.value,
    start: 'bottom bottom',
    end: 'bottom top',
    onUpdate: ({ progress }) => {
      if (hand) hand.scroll = progress
    },
  })
}

watch(active, (index) => hand?.setActive(index))
watch(locale, () => hand?.setText(cardTexts()))

onMounted(() => {
  const measure = () => {
    const { clientWidth, clientHeight } = stage.value!
    if (clientHeight) fan.value = fanFor(clientWidth / clientHeight, count)
  }
  measure()
  resize = new ResizeObserver(measure)
  resize.observe(stage.value!)
  goDeep().catch(backToPictures)
})

onBeforeUnmount(() => {
  gone = true
  window.clearTimeout(swap)
  resize?.disconnect()
  trigger?.kill()
  hand?.destroy()
})
</script>

<template>
  <div ref="root" class="hand" role="group" :aria-label="t('home.handLabel')">
    <div ref="stage" class="hand__stage" aria-hidden="true">
      <div
        class="hand__pictures"
        :class="{ 'hand__pictures--off': phase === 2 }"
        @pointerdown="onDown"
        @pointermove="onMove"
      >
        <div
          v-for="(item, i) in featuredProjects"
          :key="item.slug"
          class="picture"
          :style="place(i)"
          @pointerenter="$event.pointerType === 'mouse' && (active = i)"
          @click="onPicture(i)"
        >
          <img
            :src="`${base}art/${item.slug}/hand-${locale}.webp`"
            alt=""
            width="456"
            height="646"
            draggable="false"
            decoding="async"
            :fetchpriority="i === Math.floor(count / 2) ? 'high' : undefined"
          />
        </div>
      </div>
      <canvas ref="canvas" class="hand__canvas" :class="{ 'hand__canvas--on': phase > 0 }"></canvas>
    </div>

    <div class="container hand__bar">
      <button type="button" class="hand__step" :aria-label="t('home.handPrevious')" @click="step(-1)">
        <span aria-hidden="true">←</span>
      </button>
      <div class="hand__caption" aria-live="polite">
        <Transition name="caption" mode="out-in">
          <div :key="project.slug">
            <RouterLink class="hand__title" :to="routeTo('project', { slug: project.slug })">
              {{ project.title }} <span aria-hidden="true">→</span>
            </RouterLink>
            <p class="hand__tagline">{{ text(project.tagline) }}</p>
          </div>
        </Transition>
      </div>
      <button type="button" class="hand__step" :aria-label="t('home.handNext')" @click="step(1)">
        <span aria-hidden="true">→</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.hand__stage {
  --u: calc(var(--hand-height) / 4.02);
  position: relative;
  height: var(--hand-height);
  /* Cards at the sides may lie partly off the page. */
  overflow: clip;
  overflow-clip-margin: 0;
  mask-image: linear-gradient(#000 95%, transparent);
  /* Sideways swipes move the hand; up and down always scrolls the page. */
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
}

.hand__pictures,
.hand__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.hand__pictures {
  /* The distance of the camera in three/fan.ts. */
  perspective: calc(var(--u) * 8.372);
}

.hand__pictures--off {
  visibility: hidden;
}

.hand__canvas {
  z-index: 1;
  opacity: 0;
  pointer-events: none;
  transition: opacity 400ms ease;
}

.hand__canvas--on {
  opacity: 1;
  pointer-events: auto;
}

.picture {
  position: absolute;
  left: 50%;
  top: 50%;
  width: calc(var(--u) * 2.0727);
  margin: calc(var(--u) * -1.4682) 0 0 calc(var(--u) * -1.0364);
  cursor: pointer;
  transition: transform 480ms var(--ease-out);
}

.picture img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: calc(var(--u) * 0.18);
  box-shadow: 0 calc(var(--u) * 0.1) calc(var(--u) * 0.2) rgb(0 0 0 / 0.45);
  animation: deal 900ms var(--ease-out) calc(var(--late) * 70ms) backwards;
}

@keyframes deal {
  from {
    transform: translateY(calc(var(--u) * 4.4)) rotate(28deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .picture,
  .hand__canvas {
    transition: none;
  }

  .picture img {
    animation: none;
  }
}

.caption-enter-active,
.caption-leave-active {
  transition:
    opacity 140ms ease,
    transform 140ms ease;
}

.caption-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.caption-leave-to {
  opacity: 0;
}

.hand__bar {
  display: grid;
  grid-template-columns: auto minmax(0, 34rem) auto;
  justify-content: center;
  align-items: center;
  gap: var(--space-4);
}

.hand__caption {
  min-height: 4.4rem;
  text-align: center;
}

.hand__title {
  display: inline-block;
  padding-block: 9px;
  font-size: var(--text-lg);
  font-weight: 700;
  font-stretch: 112%;
  color: var(--text);
  text-decoration: none;
}

.hand__title:hover {
  color: var(--cyan-bright);
}

.hand__tagline {
  margin-inline: auto;
  font-size: var(--text-sm);
  color: var(--text-soft);
}

.hand__step {
  width: 44px;
  height: 44px;
  border: var(--border-width) solid var(--border-strong);
  border-radius: 50%;
  background-color: var(--surface);
  cursor: pointer;
  transition:
    border-color var(--transition),
    transform 420ms var(--ease-out);
}

.hand__step:hover {
  border-color: var(--cyan);
}

.hand__step:active {
  transform: scale(0.88);
}
</style>
