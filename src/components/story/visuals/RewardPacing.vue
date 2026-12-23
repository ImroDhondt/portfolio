<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { prefersStill, useOnScreen } from '../scene'

/** A ghost on its way past rewards. The slider sets how far apart they are. */
const { t } = useI18n()
const base = import.meta.env.BASE_URL
const root = ref<HTMLElement | null>(null)
const wait = ref(34)
/** Where the ghost is, 0 to 1. */
const at = ref(0.42)

const WIDTH = 1200
const GROUND = 392
const rewards = computed(() => {
  // Every wait is a little longer than the one before.
  const first = 0.022 + (wait.value / 100) * 0.16
  const growth = 1 + (wait.value / 100) * 0.55
  const spots: number[] = []
  let gap = first
  let spot = 0.05
  while (spot < 0.97) {
    spots.push(spot)
    spot += gap
    gap *= growth
  }
  return spots
})
/** A small hop each time a reward is reached. */
const hop = computed(() => {
  const since = Math.min(...rewards.value.map((spot) => (at.value >= spot ? at.value - spot : 1)))
  return since < 0.03 ? Math.sin((since / 0.03) * Math.PI) * 46 : 0
})
const hill = (x: number) => GROUND - Math.sin(x * 5.2 + 0.4) * 34 - x * 90

let frame = 0
let last = 0
function tick(now: number) {
  at.value = (at.value + Math.min((now - last) / 1000, 0.05) * 0.115) % 1.04
  last = now
  frame = requestAnimationFrame(tick)
}
useOnScreen(root, (seen) => {
  cancelAnimationFrame(frame)
  if (!seen || prefersStill()) return
  last = performance.now()
  frame = requestAnimationFrame(tick)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

const ground = Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${i * 20} ${hill(i / 60).toFixed(1)}`).join('')
</script>

<template>
  <div ref="root" class="pace">
    <div class="pace__view">
      <img :src="`${base}art/ghost-haunter-incremental/wide.webp`" alt="" width="1600" height="900" loading="lazy" decoding="async" />
      <svg :viewBox="`0 0 ${WIDTH} 460`" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id="pace-orb"><stop stop-color="#fffbe6" /><stop offset=".34" stop-color="#ffd873" /><stop offset=".42" stop-color="#ffb84d" stop-opacity=".55" /><stop offset="1" stop-color="#ff9d3c" stop-opacity="0" /></radialGradient>
          <linearGradient id="pace-ground" x2="0" y2="1"><stop stop-color="#3a2c86" /><stop offset=".5" stop-color="#150f3d" /><stop offset="1" stop-color="#0a0822" /></linearGradient>
        </defs>
        <path :d="`${ground}V460H0z`" fill="url(#pace-ground)" />
        <path :d="ground" fill="none" stroke="#a48bff" stroke-width="4" opacity=".8" />
        <g v-for="(spot, i) in rewards" :key="i" :transform="`translate(${spot * WIDTH} ${hill(spot) - 74})`" :class="{ got: at >= spot }" class="orb">
          <circle r="44" fill="url(#pace-orb)" />
        </g>
        <g :transform="`translate(${at * WIDTH} ${hill(at) - 34 - hop})`">
          <ellipse cx="0" :cy="34 + hop" :rx="46 - hop * 0.4" ry="7" fill="#070518" opacity=".5" />
          <image :href="`${base}story/ghost.webp`" x="-68" y="-92" width="136" height="126" :transform="`rotate(${hop * 0.16 - 3})`" />
        </g>
      </svg>
    </div>
    <div class="pace__control">
      <label for="pace-wait">{{ t('story.pacing.label') }}</label>
      <div class="pace__slide">
        <span aria-hidden="true">{{ t('story.pacing.short') }}</span>
        <input id="pace-wait" v-model.number="wait" type="range" min="0" max="100" />
        <span aria-hidden="true">{{ t('story.pacing.long') }}</span>
      </div>
      <output for="pace-wait">{{ t('story.pacing.count', { n: rewards.length }, rewards.length) }}</output>
    </div>
  </div>
</template>

<style scoped>
.pace__view {
  position: relative;
  overflow: hidden;
  border-radius: clamp(24px, 3.4vw, 48px);
  background-color: #17104a;
}

/* The house from the artwork, out of focus behind the path. */
.pace__view img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 22%;
  filter: blur(3px) brightness(0.72);
  transform: scale(1.04);
}

.pace__view svg {
  position: relative;
  width: 100%;
  height: clamp(280px, 38vw, 560px);
}

.orb circle {
  transition: transform 320ms var(--ease-out), opacity 320ms ease;
}

.got circle {
  opacity: 0.16;
  transform: scale(0.5);
}

.pace__control {
  display: grid;
  gap: var(--space-2) var(--space-6);
  margin-top: var(--space-5);
}

.pace__control label,
.pace__control output {
  font-size: var(--text-lg);
  font-weight: 650;
}

.pace__slide {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  color: var(--text-soft);
}

.pace__slide input {
  flex: 1;
  min-width: 0;
  height: 44px;
  accent-color: var(--hue);
  cursor: grab;
}

@media (min-width: 900px) {
  .pace__control {
    grid-template-columns: auto minmax(0, 1fr) 19rem;
    align-items: center;
  }

  .pace__control output {
    text-align: right;
  }
}
</style>
