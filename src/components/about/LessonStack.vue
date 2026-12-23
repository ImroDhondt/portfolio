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
        rotation: (i % 2 ? 1 : -1) * (0.7 + (i % 3) * 0.6),
        scale: 0.965,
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
          <SuitMark :suit="marks[i % 8]!" cut class="lesson__mark" />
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
  font-weight: 810;
  font-stretch: 118%;
  letter-spacing: -0.04em;
  line-height: 1.02;
}

.lessons__pile {
  display: grid;
  gap: var(--space-4);
}

.lesson {
  position: sticky;
  top: calc(80px + var(--i) * 9px);
}

.lesson__card {
  position: relative;
  display: flex;
  align-items: flex-end;
  min-height: 15.5rem;
  padding: 1.25rem 1.25rem 1.4rem;
  overflow: hidden;
  border-radius: 18px;
  color: #051b1e;
  background:
    radial-gradient(circle at 82% 30%, rgb(255 255 255 / 0.5), transparent 55%),
    repeating-conic-gradient(from 2deg at 82% 40%, rgb(255 255 255 / 0.14) 0 5deg, transparent 5deg 14deg),
    var(--hue);
  box-shadow:
    inset 0 0 0 1.5px rgb(255 255 255 / 0.55),
    inset 0 0 0 7px color-mix(in oklab, var(--hue) 82%, #052024),
    inset 0 0 0 8.5px rgb(255 255 255 / 0.3),
    0 -10px 30px -10px rgb(0 0 0 / 0.65);
}

.lesson__pip {
  position: absolute;
  left: 1.35rem;
  top: 1.35rem;
  font-size: 1.6rem;
}

.lesson__text {
  position: relative;
  z-index: 1;
  max-width: 16ch;
  font-size: clamp(1.4rem, 1rem + 2.1vw, 2.6rem);
  font-weight: 780;
  font-stretch: 112%;
  line-height: 1.06;
  letter-spacing: -0.032em;
  text-wrap: balance;
}

/* A longer thought gets a wider, slightly smaller setting. */
.lesson:nth-child(n + 7) .lesson__text {
  max-width: 22ch;
  font-size: clamp(1.2rem, 0.9rem + 1.6vw, 2.05rem);
}

.lesson__mark {
  position: absolute;
  right: -1.5rem;
  top: -1rem;
  font-size: 9.5rem;
  rotate: 9deg;
  color: color-mix(in oklab, var(--hue) 14%, #fff);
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
    font-size: clamp(2.2rem, 4vw, 3.4rem);
  }

  .lesson {
    top: calc(104px + var(--i) * 13px);
  }

  .lesson__card {
    min-height: 20rem;
    padding: 2rem 2.2rem;
  }

  .lesson__pip {
    left: 2rem;
    top: 2rem;
    font-size: 2.2rem;
  }

  .lesson__mark {
    right: 1.5rem;
    top: 1.5rem;
    font-size: 14.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .lesson {
    position: static;
  }
}
</style>
