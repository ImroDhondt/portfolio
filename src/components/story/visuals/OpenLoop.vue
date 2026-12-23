<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProgress } from '../scene'

/** The three things the project is about, on a circle that is still open. */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const progress = useProgress(root, 'top 80%', 'center 46%')
const stops = [
  { key: 'progress', x: 300, y: 62 },
  { key: 'feedback', x: 506, y: 419 },
  { key: 'motive', x: 94, y: 419 },
] as const
</script>

<template>
  <div ref="root" class="loop">
    <svg viewBox="0 0 600 580" role="img" :aria-label="t('story.loop.label')">
      <circle class="loop__rest" cx="300" cy="300" r="238" />
      <circle class="loop__done" cx="300" cy="300" r="238" pathLength="100" :style="{ strokeDashoffset: 100 - progress * 78 }" transform="rotate(-90 300 300)" />
      <g v-for="stop in stops" :key="stop.key">
        <circle class="loop__stop" :cx="stop.x" :cy="stop.y" r="25" />
      </g>
    </svg>
    <ul class="loop__names">
      <li v-for="stop in stops" :key="stop.key" :style="{ left: `${stop.x / 6}%`, top: `${stop.y / 5.8}%` }">
        {{ t(`story.loop.${stop.key}`) }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.loop {
  position: relative;
  max-width: 620px;
  margin-inline: auto;
}

.loop svg {
  width: 100%;
}

.loop circle {
  fill: none;
}

.loop__rest {
  stroke: var(--border-strong);
  stroke-width: 5;
  stroke-dasharray: 3 18;
  stroke-linecap: round;
}

.loop__done {
  stroke: var(--hue);
  stroke-width: 22;
  stroke-dasharray: 100;
  stroke-linecap: round;
}

.loop .loop__stop {
  fill: var(--text);
  stroke: var(--bg);
  stroke-width: 8;
}

.loop__names li {
  position: absolute;
  font-size: clamp(1.2rem, 0.9rem + 1.3vw, 2.1rem);
  font-weight: 760;
  letter-spacing: -0.03em;
  line-height: 1;
}

/* The names stand inside the circle, next to their stop. */
.loop__names li:nth-child(1) {
  transform: translate(-50%, 1.9em);
}

.loop__names li:nth-child(2) {
  transform: translate(-100%, -2.4em);
}

.loop__names li:nth-child(3) {
  transform: translate(0, -2.4em);
}
</style>
