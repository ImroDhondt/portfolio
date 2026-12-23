<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { part, useProgress } from '../scene'

/** A hundred lines and a gate at ninety-five. */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const progress = useProgress(root, 'top 88%', 'center 48%')
const lit = computed(() => Math.round(part(progress.value, 0, 0.92) * 95))
</script>

<template>
  <div ref="root" class="gate" :class="{ 'gate--open': lit >= 95 }" role="img" :aria-label="t('story.coverage.label')">
    <p class="gate__number" aria-hidden="true">95%</p>
    <div class="gate__lines" aria-hidden="true">
      <span
        v-for="n in 100"
        :key="n"
        :class="{ on: n <= lit, limit: n === 95 }"
        :style="{ '--tall': 62 + ((n * 37) % 23) + (n % 7) }"
      ></span>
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

.gate__lines {
  display: flex;
  align-items: end;
  gap: clamp(1px, 0.35vw, 5px);
  height: clamp(150px, 20vw, 300px);
  margin-top: clamp(2rem, 4vw, 4rem);
  border-bottom: 3px solid var(--border-strong);
}

.gate__lines span {
  flex: 1;
  height: calc(var(--tall) * 1%);
  border-radius: 3px 3px 0 0;
  background-color: var(--surface-soft);
  transition: background-color 200ms ease;
}

.gate__lines .on {
  background-color: var(--hue);
}

.gate__lines .limit {
  height: 114%;
  background-color: var(--text);
}
</style>
