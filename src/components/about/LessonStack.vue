<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocale } from '@/composables/useLocale'
import { realisations } from '@/data/capabilities'
import { prefersStill } from '@/three/support'
import type { SkillGroup } from '@/types/content'
import SuitMark from '@/components/skills/SuitMark.vue'
import { suits } from '@/components/skills/suits'

gsap.registerPlugin(ScrollTrigger)

/** The lessons as cards that pile up while the page scrolls (plain `sticky`). */
const { t } = useI18n()
const { text } = useLocale()
const root = ref<HTMLElement | null>(null)
let media: gsap.Context | undefined

/** One suit per lesson, in the order of the data. */
const marks: SkillGroup[] = [
  'languages',
  'frontend',
  'architecture',
  'databases',
  'messaging',
  'testing',
  'games',
  'devops',
]

onMounted(() => {
  if (prefersStill()) return
  media = gsap.context(() => {
    const cards = gsap.utils.toArray<HTMLElement>('.lesson__card')
    cards.forEach((card, i) => {
      const next = cards[i + 1]?.parentElement
      if (!next) return
      // A card settles a little deeper into the pile when the next one covers it.
      gsap.to(card, {
        scale: 0.975,
        ease: 'none',
        scrollTrigger: { trigger: next, start: 'top 80%', end: 'top 25%', scrub: 0.4 },
      })
    })
  }, root.value!)
})

onBeforeUnmount(() => media?.revert())
</script>

<template>
  <section ref="root" class="lessons">
    <h2 class="lessons__title">{{ t('about.realisationsTitle') }}</h2>
    <ul class="lessons__pile">
      <li
        v-for="(item, i) in text(realisations)"
        :key="i"
        class="lesson"
        :style="{ '--i': i, '--hue': suits[marks[i % 8]!].hue }"
      >
        <div class="lesson__card">
          <SuitMark :suit="marks[i % 8]!" class="lesson__pip" />
          <p class="lesson__text">{{ item }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.lessons {
  display: grid;
  gap: var(--space-6);
}

.lessons__title {
  font-size: var(--text-4xl);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

.lessons__pile {
  display: grid;
  gap: var(--space-4);
}

.lesson {
  position: sticky;
  top: calc(80px + var(--i) * 9px);
}

/* The same petrol stock as the other cards; only the pip has a colour. */
.lesson__card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-5);
  min-height: 9.5rem;
  padding: 1.25rem;
  border-radius: 16px;
  background: linear-gradient(168deg, #1d4f57, #12383f 30%, #0d2d33);
  box-shadow:
    inset 0 1px 0 rgb(214 255 248 / 0.28),
    inset 0 0 0 1px rgb(150 220 215 / 0.14),
    0 -8px 22px -8px rgb(0 0 0 / 0.6);
}

.lesson__pip {
  font-size: 1.35rem;
  color: var(--hue);
}

.lesson__text {
  max-width: 32ch;
  font-size: clamp(1.15rem, 1rem + 0.8vw, 1.6rem);
  font-weight: 620;
  font-stretch: 104%;
  line-height: 1.25;
  letter-spacing: -0.015em;
  text-wrap: balance;
}

@media (min-width: 900px) {
  .lessons {
    grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
    gap: var(--space-7);
  }

  .lessons__title {
    position: sticky;
    top: 110px;
    align-self: start;
  }

  .lesson {
    top: calc(104px + var(--i) * 10px);
  }

  .lesson__card {
    min-height: 12rem;
    padding: 1.6rem 1.8rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .lesson {
    position: static;
  }
}
</style>
