<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { profile } from '@/data/profile'
import { vReveal } from '@/directives/reveal'
import SystemMap from './SystemMap.vue'

/** What Imro is doing right now, next to the map of areas he works in. */
const { t } = useI18n()
const { text } = useLocale()
</script>

<template>
  <div class="board">
    <div v-reveal class="board__text">
      <p class="board__intro">{{ text(profile.shortIntro) }}</p>
      <dl class="board__rows">
        <div v-for="row in profile.statusRows" :key="row.key" class="board__row">
          <dt>{{ t(`home.statusKey.${row.key}`) }}</dt>
          <dd>{{ text(row.value) }}</dd>
        </div>
      </dl>
    </div>
    <SystemMap v-reveal="1" />
  </div>
</template>

<style scoped>
.board {
  display: grid;
  gap: var(--space-7);
  align-items: center;
}

@media (min-width: 900px) {
  .board {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: var(--space-8);
  }
}

.board__intro {
  font-size: var(--text-lg);
  color: var(--text-soft);
}

.board__rows {
  display: grid;
  margin-top: var(--space-5);
}

.board__row {
  display: grid;
  grid-template-columns: 7rem 1fr;
  gap: var(--space-4);
  padding-block: var(--space-3);
  border-top: var(--border-width) solid var(--border);
}

.board__row dt {
  color: var(--muted);
}

.board__row dd::first-letter {
  text-transform: uppercase;
}

.board__row dd {
  margin: 0;
  font-weight: 550;
}
</style>
