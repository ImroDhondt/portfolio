<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocale } from '@/composables/useLocale'
import { journey } from '@/data/about'
import { prefersStill } from '@/three/support'
import SceneHowest from './SceneHowest.vue'
import SceneSchool from './SceneSchool.vue'
import SceneScreen from './SceneScreen.vue'

gsap.registerPlugin(ScrollTrigger)

/** Why software engineering: the story, and the three stops along the way. */
const { t } = useI18n()
const { text } = useLocale()
const root = ref<HTMLElement | null>(null)
let media: gsap.Context | undefined

const stops = [
  { key: 'interest', scene: SceneScreen, hue: 'oklch(0.77 0.13 300)' },
  { key: 'secondary', scene: SceneSchool, hue: 'oklch(0.86 0.13 88)' },
  { key: 'howest', scene: SceneHowest, hue: 'var(--cyan)' },
] as const

onMounted(() => {
  if (prefersStill()) return
  media = gsap.context(() => {
    gsap.from('.trail__mask', {
      strokeDashoffset: 1,
      ease: 'none',
      scrollTrigger: { trigger: '.trail', start: 'top 75%', end: 'bottom 70%', scrub: 0.6 },
    })
    gsap.utils.toArray<HTMLElement>('.stop__card').forEach((card, i) => {
      gsap.from(card, {
        y: 150,
        x: -60,
        rotation: -18,
        opacity: 0,
        duration: 1,
        delay: i * 0.14,
        ease: 'back.out(1.25)',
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

    <div class="trail">
      <svg class="trail__line" viewBox="0 0 1200 460" preserveAspectRatio="none" aria-hidden="true">
        <mask id="trail-mask" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1300" height="560">
          <path
            class="trail__mask"
            pathLength="1"
            d="M-40 60C120 20 180 300 330 330S520 60 640 90s150 330 290 310 190-250 300-240"
          />
        </mask>
        <path
          class="trail__dots"
          mask="url(#trail-mask)"
          d="M-40 60C120 20 180 300 330 330S520 60 640 90s150 330 290 310 190-250 300-240"
        />
      </svg>
      <ol class="stops" :aria-label="t('home.timeline.label')">
        <li v-for="stop in stops" :key="stop.key" class="stop" :style="{ '--hue': stop.hue }">
          <div class="stop__card">
            <component :is="stop.scene" class="stop__scene" />
            <p class="stop__name">{{ t(`home.timeline.${stop.key}`) }}</p>
            <span v-if="stop.key === 'howest'" class="stop__now">{{ t('home.timeline.nowMark') }}</span>
          </div>
        </li>
      </ol>
    </div>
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
  font-weight: 810;
  font-stretch: 118%;
  letter-spacing: -0.04em;
  line-height: 1.02;
}

.journey__words p {
  font-size: clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
  line-height: 1.55;
  color: var(--text-soft);
}

.trail {
  position: relative;
}

.trail__line {
  display: none;
  overflow: visible;
}

.trail__dots,
.trail__mask {
  fill: none;
  vector-effect: non-scaling-stroke;
}

.trail__dots {
  stroke: var(--cyan);
  stroke-width: 4;
  stroke-dasharray: 2 14;
  stroke-linecap: round;
  opacity: 0.75;
}

.trail__mask {
  stroke: #fff;
  stroke-width: 40;
  stroke-dasharray: 1;
  stroke-dashoffset: 0;
  vector-effect: none;
}

.stops {
  position: relative;
  display: grid;
  gap: var(--space-5);
}

.stop__card {
  position: relative;
  padding: 11px 11px 16px;
  border-radius: 17px;
  background: linear-gradient(168deg, #34707a, #174249 18%, #0d2d33 72%, #1a4a52);
  box-shadow:
    inset 0 1px 0 rgb(214 255 248 / 0.45),
    inset 0 0 0 1px rgb(150 220 215 / 0.18),
    0 26px 46px -18px rgb(0 0 0 / 0.8);
}

.stop:nth-child(1) { rotate: -2deg; }
.stop:nth-child(2) { rotate: 1.6deg; }
.stop:nth-child(3) { rotate: -1deg; }

.stop__scene {
  width: 100%;
  border: 2.5px solid var(--hue);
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

.stop__now {
  position: absolute;
  right: 20px;
  top: -13px;
  padding: 3px 13px 4px;
  border-radius: 999px;
  background: var(--cyan);
  font-size: var(--text-sm);
  font-weight: 750;
  color: var(--bg);
}

@media (min-width: 820px) {
  .trail {
    padding-bottom: 90px;
  }

  .trail__line {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
  }

  .stops {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: clamp(1.5rem, 5vw, 4.5rem);
  }

  .stop:nth-child(1) { translate: 0 20px; }
  .stop:nth-child(2) { translate: 0 90px; }
  .stop:nth-child(3) { translate: 0 -10px; }
}

@media (min-width: 1000px) {
  .journey__words {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: var(--space-7);
  }
}
</style>
