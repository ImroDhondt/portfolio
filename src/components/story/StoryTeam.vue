<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import type { StoryCredits } from '@/data/story'
import { gsap, useScene } from './scene'

/** Team projects say who did what before anyone opens the details. */
const props = defineProps<{ credits: StoryCredits }>()

const { t } = useI18n()
const { text } = useLocale()

const rows = computed(() => {
  const { credits } = props
  return [
    { key: 'mine', name: t('story.me'), body: text(credits.mine) },
    credits.shared && { key: 'shared', name: t('story.together'), body: text(credits.shared) },
    credits.theirs && { key: 'theirs', name: text(credits.others), body: text(credits.theirs) },
  ].filter((row): row is { key: string; name: string; body: string } => Boolean(row))
})

const root = ref<HTMLElement | null>(null)
useScene(root, () => {
  for (const row of gsap.utils.toArray<HTMLElement>('.team__row')) {
    gsap.from(row.children, {
      x: (i) => (i ? 70 : -70),
      opacity: 0,
      duration: 1,
      ease: 'expo.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: row, start: 'top 88%', once: true },
    })
  }
})
</script>

<template>
  <section ref="root" class="team" aria-labelledby="team-title">
    <h2 id="team-title" class="team__title">{{ t('story.team') }}</h2>
    <dl class="team__list">
      <div v-for="row in rows" :key="row.key" class="team__row" :class="`team__row--${row.key}`">
        <dt>{{ row.name }}</dt>
        <dd>{{ row.body }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.team {
  width: 100%;
  max-width: 1440px;
  margin-inline: auto;
  padding-inline: clamp(1rem, 4.4vw, 5rem);
}

.team__title {
  font-size: var(--text-xl);
}

.team__list {
  margin-top: var(--space-5);
}

.team__row {
  display: grid;
  gap: var(--space-3) var(--space-7);
  padding-block: clamp(1.5rem, 3.2vw, 3rem);
  border-top: var(--border-width) solid var(--border-strong);
  overflow: clip;
}

.team__row dt {
  font-size: clamp(1.75rem, 1.2rem + 2.4vw, 3.4rem);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.05;
  color: var(--text-soft);
}

.team__row--mine dt {
  color: var(--hue);
}

.team__row dd {
  margin: 0;
  max-width: 44ch;
  font-size: clamp(1.08rem, 1rem + 0.45vw, 1.4rem);
  line-height: 1.5;
}

@media (min-width: 900px) {
  .team__row {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    align-items: center;
  }
}
</style>
