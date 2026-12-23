<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import type { ProjectEvidence } from '@/types/content'

const props = defineProps<{ evidence: ProjectEvidence }>()

const { t } = useI18n()
const { text } = useLocale()

type Tone = 'verified' | 'mine' | 'team' | 'warn' | 'plan'

const blocks = computed(() => {
  const all: { key: string; tone: Tone; items: string[] }[] = [
    { key: 'verified', tone: 'verified', items: text(props.evidence.verified) },
    { key: 'builtByMe', tone: 'mine', items: text(props.evidence.builtByMe) },
    {
      key: 'providedByTeam',
      tone: 'team',
      items: props.evidence.providedByTeam ? text(props.evidence.providedByTeam) : [],
    },
    { key: 'limitations', tone: 'warn', items: text(props.evidence.limitations) },
    { key: 'planned', tone: 'plan', items: text(props.evidence.planned) },
    {
      key: 'cannotShow',
      tone: 'warn',
      items: props.evidence.cannotShow ? text(props.evidence.cannotShow) : [],
    },
  ]
  return all.filter((block) => block.items.length > 0)
})
</script>

<template>
  <section class="evidence" aria-labelledby="evidence-title">
    <div class="evidence__head">
      <h3 id="evidence-title" class="evidence__title">{{ t('evidence.title') }}</h3>
      <p class="evidence__intro">{{ t('evidence.intro') }}</p>
    </div>

    <div class="evidence__grid">
      <section v-for="block in blocks" :key="block.key" class="block" :class="`block--${block.tone}`">
        <h4 class="block__title">{{ t(`evidence.${block.key}`) }}</h4>
        <ul class="block__list">
          <li v-for="item in block.items" :key="item">{{ item }}</li>
        </ul>
      </section>
    </div>
  </section>
</template>

<style scoped>
.evidence {
  margin-top: var(--space-6);
  padding: clamp(1.5rem, 4vw, 4rem);
  background-color: var(--bg);
  border-radius: clamp(20px, 2.4vw, 32px);
}

.evidence__head {
  display: grid;
  gap: var(--space-3);
  margin-bottom: clamp(2rem, 4vw, 3.5rem);
}

.evidence__title {
  font-size: clamp(1.7rem, 1.2rem + 2vw, 3rem);
  font-weight: 780;
  letter-spacing: -0.035em;
}

.evidence__intro {
  color: var(--text-soft);
}

.block {
  --tone: var(--border-strong);
  break-inside: avoid;
  margin-bottom: clamp(2rem, 3.5vw, 3rem);
}

@media (min-width: 840px) {
  .evidence__grid {
    columns: 2;
    column-gap: clamp(2.5rem, 5vw, 5rem);
  }
}

.block--verified {
  --tone: var(--success);
}

.block--mine {
  --tone: var(--cyan);
}

.block--team {
  --tone: var(--blue);
}

.block--warn {
  --tone: var(--warning);
}

.block--plan {
  --tone: var(--muted);
}

.block__title {
  margin-bottom: var(--space-4);
  color: var(--tone);
  font-size: var(--text-xl);
}

.block__list {
  display: grid;
  gap: var(--space-3);
  color: var(--text-soft);
}

.block__list > li {
  position: relative;
  padding-left: var(--space-5);
}

/* Colour repeats what the heading says; it never stands alone. */
.block__list > li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.55em;
  width: 9px;
  height: 9px;
  border-radius: 2px;
  background-color: var(--tone);
}

.block--warn .block__list > li::before,
.block--plan .block__list > li::before {
  background: none;
  border: 2px solid var(--tone);
}
</style>
