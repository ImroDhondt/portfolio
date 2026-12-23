<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { realisations } from '@/data/capabilities'
import { vReveal } from '@/directives/reveal'

/** What building software has taught Imro: eight statements, all readable at once. */
const { t } = useI18n()
const { text } = useLocale()
</script>

<template>
  <section class="lessons">
    <h2>{{ t('about.realisationsTitle') }}</h2>
    <ul v-reveal class="lessons__list">
      <li v-for="(item, i) in text(realisations)" :key="i">{{ item }}</li>
    </ul>
  </section>
</template>

<style scoped>
.lessons {
  display: grid;
  gap: var(--space-6);
}

.lessons h2 {
  font-size: var(--text-4xl);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

.lessons__list li {
  padding-block: var(--space-4);
  border-top: var(--border-width) solid var(--border);
  font-size: clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.012em;
  text-wrap: pretty;
}

@media (min-width: 720px) {
  .lessons__list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--space-7);
  }

  .lessons__list li {
    padding-block: var(--space-5);
  }
}
</style>
