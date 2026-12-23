<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocale } from '@/composables/useLocale'
import { teamContribution } from '@/data/capabilities'
import { prefersStill } from '@/three/support'
import type { SkillGroup } from '@/types/content'
import SuitMark from '@/components/skills/SuitMark.vue'
import { suits } from '@/components/skills/suits'

gsap.registerPlugin(ScrollTrigger)

/** What Imro brings to a team, held as one hand of eight cards. */
const { t } = useI18n()
const { text } = useLocale()
const root = ref<HTMLElement | null>(null)
let media: gsap.Context | undefined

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

onMounted(() => {
  if (prefersStill()) return
  media = gsap.context(() => {
    gsap.from('.trait__card', {
      x: (i: number) => (3.5 - i) * 110,
      y: 170,
      rotation: (i: number) => (3.5 - i) * 4,
      duration: 1,
      stagger: 0.05,
      ease: 'back.out(1.2)',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.traits', start: 'top 82%', once: true },
    })
  }, root.value!)
})

onBeforeUnmount(() => media?.revert())
</script>

<template>
  <section ref="root" class="team">
    <div class="team__head">
      <h2>{{ t('about.teamTitle') }}</h2>
      <p>{{ text(teamContribution.statement) }}</p>
    </div>
    <ul class="traits">
      <li
        v-for="(item, i) in text(teamContribution.items)"
        :key="i"
        class="trait"
        :style="{ '--i': i - 3.5, '--arc': (i - 3.5) ** 2, '--hue': suits[marks[i % 8]!].hue }"
      >
        <div class="trait__card">
          <p>{{ item }}</p>
          <span class="trait__window" aria-hidden="true"><SuitMark :suit="marks[i % 8]!" cut /></span>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.team__head {
  display: grid;
  gap: var(--space-5);
  margin-bottom: var(--space-6);
}

.team__head h2 {
  font-size: var(--text-4xl);
  font-weight: 810;
  font-stretch: 118%;
  letter-spacing: -0.04em;
  line-height: 1.02;
}

.team__head p {
  max-width: 38rem;
  font-size: clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
  line-height: 1.5;
  color: var(--text-soft);
}

.trait {
  position: relative;
  height: 56px;
}

.trait:last-child {
  height: auto;
}

.trait__card {
  display: flex;
  flex-direction: column;
  height: 15rem;
  padding: 0 12px 12px;
  border-radius: 15px;
  background: linear-gradient(168deg, #34707a, #174249 20%, #0d2d33 72%, #1a4a52);
  box-shadow:
    inset 0 1px 0 rgb(214 255 248 / 0.45),
    inset 0 0 0 1px rgb(150 220 215 / 0.18),
    0 -6px 18px -5px rgb(1 10 12 / 0.75);
}

.trait__card p {
  display: flex;
  align-items: center;
  min-height: 56px;
  font-size: 0.975rem;
  font-weight: 680;
  font-stretch: 105%;
  line-height: 1.18;
  letter-spacing: -0.012em;
}

.trait__window {
  display: grid;
  flex: 1;
  place-items: center;
  border: 2px solid var(--hue);
  border-radius: 9px;
  font-size: 6rem;
  color: var(--hue);
  background:
    radial-gradient(circle, color-mix(in oklab, var(--hue) 46%, transparent), transparent 66%),
    repeating-conic-gradient(from 4deg, color-mix(in oklab, var(--hue) 16%, transparent) 0 8deg, transparent 8deg 18deg),
    linear-gradient(color-mix(in oklab, var(--hue) 32%, #06181b), color-mix(in oklab, var(--hue) 8%, #06181b));
}

/* Wide screens: a real hand. The cards overlap, the words never do. */
@media (min-width: 1080px) {
  .traits {
    display: grid;
    grid-template-columns: repeat(8, minmax(0, 1fr));
    padding: 10px 22px 84px 0;
  }

  .trait,
  .trait:last-child {
    height: auto;
    width: calc(100% + 26px);
    transform: translateY(calc(var(--arc) * 5.5px)) rotate(calc(var(--i) * 2.7deg));
    transition: transform 420ms var(--ease-out);
  }

  .trait__card {
    height: 17.5rem;
  }

  .trait__card p {
    align-items: flex-start;
    min-height: 7.4rem;
    padding: 14px 22px 0 2px;
    font-size: 0.9375rem;
  }

  .trait__window {
    font-size: 4.8rem;
  }

  .trait:hover {
    z-index: 1;
    transform: translateY(calc(var(--arc) * 5.5px - 26px)) rotate(calc(var(--i) * 1.2deg)) scale(1.05);
  }
}
</style>
