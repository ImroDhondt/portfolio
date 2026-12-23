<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import type { StoryBeat, StoryVisual } from '@/data/story'
import { gsap, useScene } from './scene'
import TierShaft from './visuals/TierShaft.vue'
import DropCurve from './visuals/DropCurve.vue'
import EventFlow from './visuals/EventFlow.vue'
import CoverageGate from './visuals/CoverageGate.vue'
import ContagionGrid from './visuals/ContagionGrid.vue'
import DrawnPatients from './visuals/DrawnPatients.vue'
import TownBoard from './visuals/TownBoard.vue'
import TestWall from './visuals/TestWall.vue'
import WorkflowGate from './visuals/WorkflowGate.vue'
import SharedAction from './visuals/SharedAction.vue'
import TracePair from './visuals/TracePair.vue'
import WeekPlanner from './visuals/WeekPlanner.vue'
import DeviceFallback from './visuals/DeviceFallback.vue'
import TwoClocks from './visuals/TwoClocks.vue'
import FourCards from './visuals/FourCards.vue'
import SharedLibrary from './visuals/SharedLibrary.vue'
import BlankCard from './visuals/BlankCard.vue'
import RewardPacing from './visuals/RewardPacing.vue'
import OpenLoop from './visuals/OpenLoop.vue'

/** One moment of the story: a few large words and the drawing they belong to. */
const props = defineProps<{ beat: StoryBeat }>()

const { t } = useI18n()
const { text, routeTo } = useLocale()

const visuals: Partial<Record<StoryVisual, Component>> = {
  tiers: TierShaft,
  curve: DropCurve,
  events: EventFlow,
  coverage: CoverageGate,
  contagion: ContagionGrid,
  patients: DrawnPatients,
  town: TownBoard,
  tests: TestWall,
  gates: WorkflowGate,
  actions: SharedAction,
  trace: TracePair,
  week: WeekPlanner,
  device: DeviceFallback,
  clocks: TwoClocks,
  cards: FourCards,
  library: SharedLibrary,
  blank: BlankCard,
  pacing: RewardPacing,
  loop: OpenLoop,
}
const visual = computed(() => props.beat.visual && visuals[props.beat.visual])
const words = computed(() => text(props.beat.title).split(' '))

const root = ref<HTMLElement | null>(null)
useScene(root, (el) => {
  gsap.from('.beat__word', {
    yPercent: 35,
    opacity: 0,
    duration: 0.8,
    stagger: 0.02,
    ease: 'expo.out',
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '.beat__title', start: 'top 88%', once: true },
  })
  if (el.classList.contains('beat--field')) {
    // The panel settles as it arrives.
    gsap.from('.beat__inner', {
      scale: 0.97,
      y: 40,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: 0.4 },
    })
  }
})
</script>

<template>
  <section ref="root" class="beat" :class="`beat--${beat.staging}`" :aria-labelledby="`beat-${beat.id}`">
    <div class="beat__inner">
      <div class="beat__words">
        <h2 :id="`beat-${beat.id}`" class="beat__title">
          <template v-for="(word, i) in words" :key="i"><span class="beat__word">{{ word }}</span>{{ ' ' }}</template>
        </h2>
        <div v-if="beat.text" class="beat__text">
          <p>{{ text(beat.text) }}</p>
          <RouterLink v-if="beat.contact" class="button button--primary" :to="routeTo('contact')">
            {{ t('story.contact') }}
          </RouterLink>
        </div>
      </div>
      <div v-if="visual" class="beat__visual">
        <component :is="visual" />
        <p v-if="beat.note" class="beat__note">{{ text(beat.note) }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.beat {
  overflow-x: clip;
}

.beat__inner {
  width: 100%;
  max-width: 1440px;
  margin-inline: auto;
  padding-inline: clamp(1rem, 4.4vw, 5rem);
}

.beat__title {
  font-size: clamp(1.9rem, 1.2rem + 2.6vw, 3.5rem);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

.beat__word {
  display: inline-block;
}

.beat__text {
  display: grid;
  justify-items: start;
  gap: var(--space-5);
}

.beat__text p {
  max-width: 42ch;
  font-size: clamp(1.08rem, 1rem + 0.45vw, 1.4rem);
  line-height: 1.5;
  color: var(--text-soft);
}

.beat__visual {
  min-width: 0;
}

.beat__note {
  margin-top: var(--space-4);
  font-size: var(--text-sm);
  color: var(--muted);
}

.beat__words {
  display: grid;
  gap: var(--space-5);
}

.beat__words + .beat__visual {
  margin-top: clamp(2.5rem, 6vw, 5rem);
}

.beat--voice .beat__title {
  max-width: 21ch;
  font-size: clamp(1.75rem, 1.1rem + 2.9vw, 3.9rem);
  font-stretch: 106%;
  line-height: 1.12;
}

/* The colour of the project fills a card as wide as the table. */
.beat--field .beat__inner {
  width: min(1560px, 100% - clamp(1rem, 3vw, 3rem));
  max-width: none;
  padding: clamp(2.25rem, 6vw, 6rem) clamp(1.25rem, 5vw, 5.5rem);
  border-radius: clamp(24px, 3.4vw, 48px);
  background-color: color-mix(in oklab, var(--hue) 84%, #1d4c53);
  color: var(--bg);
  box-shadow: 0 50px 90px -40px rgb(1 10 12 / 0.8);
}

.beat--field .beat__text p {
  color: #0b2b30;
  font-weight: 520;
}

.beat--field :deep(:focus-visible) {
  outline-color: var(--bg);
}

@media (min-width: 960px) {
  .beat--wide .beat__words {
    grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr);
    align-items: end;
    gap: var(--space-7);
  }

  .beat--voice .beat__words {
    gap: var(--space-6);
  }

  .beat--voice .beat__text {
    margin-left: 33%;
  }

  .beat--left .beat__inner,
  .beat--right .beat__inner,
  .beat--field .beat__inner {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
    align-items: center;
    gap: clamp(2rem, 5vw, 5.5rem);
  }

  .beat--right .beat__inner {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  }

  .beat--right .beat__visual {
    order: -1;
  }

  .beat--left .beat__title,
  .beat--right .beat__title,
  .beat--field .beat__title {
    font-size: clamp(2rem, 1rem + 2.1vw, 3.2rem);
  }

  .beat--left .beat__words + .beat__visual,
  .beat--right .beat__words + .beat__visual,
  .beat--field .beat__words + .beat__visual {
    margin-top: 0;
  }
}
</style>
