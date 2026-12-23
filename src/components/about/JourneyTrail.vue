<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocale } from '@/composables/useLocale'
import { journey } from '@/data/about'
import { prefersStill } from '@/three/support'

gsap.registerPlugin(ScrollTrigger)

/** Why software engineering: the story, and the three stops along the way. */
const { t } = useI18n()
const { text } = useLocale()
const base = import.meta.env.BASE_URL
const root = ref<HTMLElement | null>(null)
let media: gsap.Context | undefined

const stops = ['interest', 'secondary', 'howest'] as const

onMounted(() => {
  if (prefersStill()) return
  media = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('.stop__card').forEach((card, i) => {
      gsap.from(card, {
        y: 28,
        opacity: 0,
        duration: 1,
        delay: i * 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: card.parentElement, start: 'top 88%', once: true },
      })
    })
  }, root.value!)
})

onBeforeUnmount(() => media?.revert())
</script>

<template>
  <section ref="root" class="journey">
    <div class="journey__words">
      <h2>{{ t('about.journeyTitle') }}</h2>
      <p>{{ text(journey) }}</p>
    </div>

    <ol class="stops" :aria-label="t('home.timeline.label')">
      <li v-for="stop in stops" :key="stop">
        <div class="stop__card">
          <img class="stop__scene" :src="`${base}about/${stop}.webp`" alt="" width="1000" height="700" loading="lazy" decoding="async" />
          <p class="stop__name">{{ t(`home.timeline.${stop}`) }}</p>
        </div>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.journey {
  display: grid;
  gap: var(--space-7);
}

.journey__words {
  display: grid;
  gap: var(--space-5);
}

.journey__words h2 {
  font-size: var(--text-4xl);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

.journey__words p {
  font-size: clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
  line-height: 1.55;
  color: var(--text-soft);
}

.stops {
  display: grid;
  gap: var(--space-5);
}

.stop__card {
  height: 100%;
  padding: 11px 11px 16px;
  border-radius: 17px;
  background: linear-gradient(168deg, #34707a, #174249 18%, #0d2d33 72%, #1a4a52);
  box-shadow:
    inset 0 1px 0 rgb(214 255 248 / 0.45),
    inset 0 0 0 1px rgb(150 220 215 / 0.18),
    0 26px 46px -18px rgb(0 0 0 / 0.8);
}

.stop__scene {
  display: block;
  width: 100%;
  height: auto;
  border: 1.5px solid rgb(98 216 200 / 0.55);
  border-radius: 11px;
}

.stop__name {
  padding: 14px 5px 0;
  font-size: var(--text-lg);
  font-weight: 700;
  font-stretch: 108%;
  line-height: 1.2;
  letter-spacing: -0.018em;
}

@media (min-width: 720px) {
  .stops {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1000px) {
  .journey__words {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: var(--space-7);
  }
}
</style>
