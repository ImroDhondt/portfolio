<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { teamContribution } from '@/data/capabilities'
import { vReveal } from '@/directives/reveal'
import type { SkillGroup } from '@/types/content'
import SuitMark from '@/components/skills/SuitMark.vue'
import { suits } from '@/components/skills/suits'

/** What Imro brings to a team: eight plain statements, each with its suit. */
const { t } = useI18n()
const { text } = useLocale()

const marks: SkillGroup[] = [
  'frontend',
  'backend',
  'games',
  'testing',
  'messaging',
  'devops',
  'mobile',
  'architecture',
]
</script>

<template>
  <section class="team">
    <div class="team__head">
      <h2>{{ t('about.teamTitle') }}</h2>
      <p>{{ text(teamContribution.statement) }}</p>
    </div>
    <ul v-reveal class="traits">
      <li v-for="(item, i) in text(teamContribution.items)" :key="i" class="trait" :style="{ '--hue': suits[marks[i % 8]!].hue }">
        <SuitMark :suit="marks[i % 8]!" class="trait__pip" />
        <p>{{ item }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.team {
  display: grid;
  gap: var(--space-6) var(--space-7);
}

.team__head {
  display: grid;
  align-content: start;
  gap: var(--space-5);
}

.team__head h2 {
  font-size: var(--text-4xl);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

.team__head p {
  max-width: 38rem;
  font-size: var(--text-lg);
  line-height: 1.5;
  color: var(--text-soft);
}

.trait {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: var(--space-4);
  padding-block: var(--space-4);
  border-top: var(--border-width) solid var(--border);
  font-weight: 550;
}

.trait__pip {
  margin-top: 0.15em;
  font-size: 1.2rem;
  color: var(--hue);
}

@media (min-width: 720px) {
  .traits {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-content: start;
    column-gap: var(--space-7);
  }
}

@media (min-width: 1000px) {
  .team {
    grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  }
}
</style>
