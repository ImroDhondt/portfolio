<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { DEMO_TIERS, dropDuration, dropPosition } from '@/data/edgeCaseDemo'
import { useProgress } from '../scene'

/** The real motion of the drop, plotted: depth going down, time to the right. */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const progress = useProgress(root, 'top 80%', 'center 42%')

const WIDTH = 640
const FLOOR = 92
const total = dropDuration(6)
const at = (share: number) => ({ x: 20 + share * (WIDTH - 200), y: 10 + dropPosition(share * total, 6) * FLOOR })
const line = Array.from({ length: 241 }, (_, i) => {
  const { x, y } = at(i / 240)
  return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
}).join('')
const head = computed(() => at(progress.value))
const tone = computed(() => DEMO_TIERS[Math.min(5, Math.floor(dropPosition(progress.value * total, 6)))]!.color)
</script>

<template>
  <div ref="root" class="curve">
    <svg :viewBox="`0 0 ${WIDTH} 600`" role="img" :aria-label="t('story.curve.label')">
      <defs>
        <clipPath id="curve-done"><rect x="0" y="-20" :width="head.x" height="640" /></clipPath>
      </defs>
      <g v-for="(tier, i) in DEMO_TIERS" :key="tier.name">
        <rect x="0" :y="10 + i * FLOOR" :width="WIDTH" :height="FLOOR" :fill="tier.color" opacity="0.09" />
        <rect x="0" :y="10 + (i + 1) * FLOOR - 3" :width="WIDTH" height="3" :fill="tier.color" />
        <text x="626" :y="10 + i * FLOOR + 32" text-anchor="end" :fill="tier.color">{{ tier.name }}</text>
      </g>
      <path :d="line" class="curve__ghost" />
      <path :d="line" class="curve__line" clip-path="url(#curve-done)" />
      <circle :cx="head.x" :cy="head.y" r="26" :fill="tone" opacity="0.22" />
      <circle :cx="head.x" :cy="head.y" r="12" :fill="tone" />
      <text x="20" y="592" class="curve__axis">{{ t('story.curve.time') }} →</text>
    </svg>
  </div>
</template>

<style scoped>
.curve svg {
  width: 100%;
  overflow: visible;
}

.curve path {
  fill: none;
  stroke-linejoin: round;
  stroke-linecap: round;
}

.curve__ghost {
  stroke: var(--border-strong);
  stroke-width: 2;
  stroke-dasharray: 2 9;
}

.curve__line {
  stroke: var(--text);
  stroke-width: 7;
}

.curve text {
  font-size: 22px;
  font-weight: 700;
}

.curve .curve__axis {
  fill: var(--muted);
  font-size: 18px;
  font-weight: 550;
}
</style>
