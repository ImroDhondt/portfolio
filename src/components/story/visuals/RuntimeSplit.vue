<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import type { StoryBeat } from '@/data/story'
import { gsap, useScene } from '../scene'

/** Two halves of the screen, one per service, that meet at their contract. */
defineProps<{ beat: StoryBeat }>()

const { t } = useI18n()
const { text } = useLocale()

const sides = [
  { key: 'left', runtime: '.NET 10', parts: ['C#', 'ASP.NET Core', 'Entity Framework Core', 'PostgreSQL'] },
  { key: 'right', runtime: 'Deno 2', parts: ['TypeScript', 'Oak', 'MongoDB'] },
] as const

const root = ref<HTMLElement | null>(null)
useScene(root, (el) => {
  const scrollTrigger = { trigger: el, start: 'top 90%', end: 'top 25%', scrub: 0.5 }
  gsap.from('.half--left', { xPercent: -60, yPercent: 12, ease: 'power1.out', scrollTrigger })
  gsap.from('.half--right', { xPercent: 60, yPercent: -12, ease: 'power1.out', scrollTrigger })
  gsap.from('.split__contract', {
    scale: 0,
    rotate: -50,
    ease: 'power3.out',
    duration: 0.8,
    scrollTrigger: { trigger: el, start: 'top 32%', once: true },
  })
})
</script>

<template>
  <section ref="root" class="split" aria-labelledby="beat-runtimes">
    <div class="split__words">
      <h2 id="beat-runtimes">{{ text(beat.title) }}</h2>
      <p v-if="beat.text">{{ text(beat.text) }}</p>
    </div>
    <div class="split__halves">
      <div v-for="side in sides" :key="side.key" class="half" :class="`half--${side.key}`">
        <h3>{{ t(`story.runtimes.${side.key}`) }}</h3>
        <p class="half__runtime">{{ side.runtime }}</p>
        <ul>
          <li v-for="item in side.parts" :key="item">{{ item }}</li>
        </ul>
      </div>
      <p class="split__contract">{{ t('story.runtimes.contract') }}</p>
    </div>
  </section>
</template>

<style scoped>
.split {
  overflow: clip;
}

.split__words {
  display: grid;
  justify-items: center;
  gap: var(--space-4);
  padding-inline: var(--space-4);
  text-align: center;
}

.split__words h2 {
  font-size: clamp(1.9rem, 1.2rem + 2.6vw, 3.5rem);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

.split__words p {
  font-size: clamp(1.08rem, 1rem + 0.45vw, 1.4rem);
  color: var(--text-soft);
}

.split__halves {
  position: relative;
  display: grid;
  margin-top: clamp(2.5rem, 5vw, 5rem);
}

.half {
  display: grid;
  align-content: center;
  gap: var(--space-4);
  min-height: clamp(300px, 32vw, 500px);
  padding: clamp(1.5rem, 5vw, 5rem);
}

.half h3 {
  font-size: clamp(1.25rem, 1rem + 1vw, 2rem);
}

.half__runtime {
  font-size: clamp(2.6rem, 5vw, 5rem);
  font-weight: 830;
  font-stretch: 125%;
  letter-spacing: -0.03em;
  line-height: 0.9;
  white-space: nowrap;
}

.half li {
  font-size: clamp(1.1rem, 1rem + 0.7vw, 1.7rem);
  font-weight: 560;
  line-height: 1.45;
}

.half--left {
  background-color: color-mix(in oklab, var(--hue) 84%, #1d4c53);
  color: var(--bg);
}

.half--right {
  background-color: #0a2340;
  color: #dce8ff;
}

.split__contract {
  --size: clamp(116px, 12vw, 190px);
  position: absolute;
  left: 50%;
  top: 50%;
  display: grid;
  place-items: center;
  width: var(--size);
  height: var(--size);
  margin: calc(var(--size) / -2) 0 0 calc(var(--size) / -2);
  border: 6px solid #0a2340;
  border-radius: 50%;
  background-color: var(--text);
  color: var(--bg);
  font-size: clamp(1.1rem, 1.5vw, 1.6rem);
  font-weight: 780;
}

@media (min-width: 900px) {
  .split__halves {
    grid-template-columns: 1fr 1fr;
  }

  /* The halves meet at a slant. */
  .half--left {
    margin-right: -4vw;
    clip-path: polygon(0 0, 100% 0, calc(100% - 8vw) 100%, 0 100%);
  }

  .half--right {
    margin-left: -4vw;
    padding-left: calc(8vw + 6rem);
    clip-path: polygon(8vw 0, 100% 0, 100% 100%, 0 100%);
  }
}

@media (max-width: 899px) {
  .split__contract {
    left: auto;
    right: 0.75rem;
    margin-left: 0;
  }
}
</style>
