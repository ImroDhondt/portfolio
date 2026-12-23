<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { part, useProgress } from '../scene'

/** Three modules lead to one and the same action. */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const progress = useProgress(root, 'top 75%', 'center 45%')
const sources = ['audits', 'inspections', 'incidents'] as const
</script>

<template>
  <div ref="root" class="hub" :style="{ '--p': progress }">
    <ul class="hub__sources">
      <li v-for="key in sources" :key="key">{{ t(`story.actions.${key}`) }}</li>
    </ul>
    <svg class="hub__lines" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true">
      <path
        v-for="(y, i) in [50, 150, 250]"
        :key="y"
        :d="`M0 ${y}C110 ${y} 90 150 200 150`"
        pathLength="1"
        :style="{ strokeDashoffset: 1 - part(progress, i * 0.16, 0.6 + i * 0.16) }"
      />
    </svg>
    <div class="hub__card">
      <span class="hub__tick" aria-hidden="true">✓</span>
      <strong>{{ t('story.actions.action') }}</strong>
    </div>
  </div>
</template>

<style scoped>
.hub {
  display: grid;
  grid-template-columns: auto minmax(40px, 1fr) minmax(0, clamp(130px, 17vw, 250px));
  align-items: center;
  height: clamp(320px, 38vw, 560px);
}

.hub__sources {
  display: grid;
  grid-template-rows: repeat(3, 1fr);
  align-items: center;
  height: 100%;
  font-size: clamp(1.15rem, 0.7rem + 1.7vw, 2.4rem);
  font-weight: 740;
  font-stretch: 112%;
  letter-spacing: -0.03em;
}

.hub__lines {
  width: 100%;
  height: 100%;
  padding-inline: var(--space-3) 0;
}

.hub__lines path {
  fill: none;
  stroke: var(--hue);
  stroke-width: 6;
  stroke-dasharray: 1;
  vector-effect: none;
}

.hub__card {
  position: relative;
  display: grid;
  align-content: end;
  aspect-ratio: 5 / 7;
  padding: clamp(0.9rem, 1.7vw, 1.75rem);
  border-radius: clamp(14px, 1.8vw, 26px);
  background-color: var(--hue);
  color: var(--bg);
  /* It pops up once the lines arrive. */
  transform: rotate(calc(8deg - var(--p) * 5deg)) scale(calc(0.86 + var(--p) * 0.14));
  box-shadow:
    -10px 14px 0 -2px color-mix(in srgb, var(--hue) 55%, #06181b),
    -20px 28px 0 -4px color-mix(in srgb, var(--hue) 28%, #06181b);
}

.hub__card strong {
  font-size: clamp(1.05rem, 0.7rem + 1.2vw, 1.9rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.03em;
}

.hub__tick {
  position: absolute;
  left: clamp(0.9rem, 1.7vw, 1.75rem);
  top: clamp(0.7rem, 1.4vw, 1.4rem);
  font-size: clamp(2.6rem, 6vw, 6rem);
  font-weight: 800;
  line-height: 1;
}
</style>
