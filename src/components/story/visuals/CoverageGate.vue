<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { part, useProgress } from '../scene'

/** One bar that fills up to the gate at ninety-five. */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const progress = useProgress(root, 'top 88%', 'center 48%')
const lit = computed(() => Math.round(part(progress.value, 0, 0.92) * 95))
</script>

<template>
  <div ref="root" class="gate" :class="{ 'gate--open': lit >= 95 }" role="img" :aria-label="t('story.coverage.label')">
    <p class="gate__number" aria-hidden="true">95%</p>
    <div class="gate__bar" aria-hidden="true">
      <span class="gate__fill" :style="{ scale: `${lit / 100} 1` }"></span>
    </div>
  </div>
</template>

<style scoped>
.gate__number {
  max-width: none;
  /* The number ends where the gate stands. */
  margin-right: 5%;
  text-align: right;
  font-size: clamp(4.5rem, 15vw, 13rem);
  font-weight: 820;
  font-stretch: 125%;
  letter-spacing: -0.03em;
  line-height: 0.76;
  color: color-mix(in srgb, var(--hue) 34%, #0c272b);
  transition: color 420ms ease;
}

.gate--open .gate__number {
  color: var(--hue);
}

.gate__bar {
  position: relative;
  height: clamp(18px, 2vw, 28px);
  margin-top: clamp(1.5rem, 3vw, 2.75rem);
  border-radius: 6px;
  background-color: var(--surface-soft);
}

.gate__fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-color: var(--hue);
  transform-origin: left;
}

/* The gate itself. */
.gate__bar::after {
  content: '';
  position: absolute;
  inset: -12px auto -12px 95%;
  width: 4px;
  border-radius: 2px;
  background-color: var(--text);
}
</style>
