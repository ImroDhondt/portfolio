<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { currentlyLearning } from '@/data/skills'
import { vReveal } from '@/directives/reveal'

/** What Imro is learning now, and through which work. */
const { t } = useI18n()
const { text } = useLocale()
</script>

<template>
  <section class="learning">
    <h2>{{ t('home.learningTitle') }}</h2>
    <ul v-reveal>
      <li v-for="item in currentlyLearning" :key="item.name" class="learning__row">
        <h3>{{ item.name }}</h3>
        <p>{{ text(item.note) }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.learning {
  display: grid;
  gap: var(--space-6) var(--space-7);
  padding-block: var(--space-9) var(--space-8);
}

.learning h2 {
  font-size: var(--text-4xl);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

.learning__row {
  display: grid;
  gap: var(--space-1) var(--space-6);
  padding-block: var(--space-4);
  border-top: var(--border-width) solid var(--border);
}

.learning__row h3 {
  font-size: var(--text-xl);
  font-weight: 700;
  line-height: 1.2;
}

.learning__row p {
  color: var(--text-soft);
}

@media (min-width: 720px) {
  .learning__row {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    align-items: baseline;
  }
}

@media (min-width: 1000px) {
  .learning {
    grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  }
}
</style>
