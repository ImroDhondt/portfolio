<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import type { StoryShot } from '@/data/story'
import { gsap, useScene } from './scene'

/**
 * Real screenshots as screens standing on the table. They lean back when they
 * come in and straighten as they reach the reader. Each one opens large.
 */
const props = defineProps<{ shots: StoryShot[] }>()

const { t } = useI18n()
const { text } = useLocale()

const base = import.meta.env.BASE_URL
const root = ref<HTMLElement | null>(null)
const dialog = ref<HTMLDialogElement | null>(null)
const index = ref(0)
const current = computed(() => props.shots[index.value]!)
/** Tall screens are phones; those are held like a hand of cards. */
const phones = computed(() => props.shots.every((shot) => shot.height > shot.width))

async function open(at: number) {
  index.value = at
  await nextTick()
  dialog.value?.showModal()
}

function step(by: number) {
  index.value = (index.value + by + props.shots.length) % props.shots.length
}

/** A click beside the picture closes it. */
function onBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) dialog.value?.close()
}

useScene(root, () => {
  if (phones.value) {
    gsap.matchMedia().add('(min-width: 860px)', () => {
      gsap.from('.shot', {
        '--spread': 0,
        y: 260,
        ease: 'power1.out',
        scrollTrigger: { trigger: '.shots__list', start: 'top bottom', end: 'top 18%', scrub: 0.5 },
      })
    })
    return
  }
  gsap.utils.toArray<HTMLElement>('.shot').forEach((shot, i) => {
    const side = i === 0 ? 0 : i % 2 ? 1 : -1
    gsap.fromTo(
      shot.querySelector('.shot__screen'),
      { rotateX: i === 0 ? 38 : 22, rotateY: side * 26, rotateZ: side * -3, scale: i === 0 ? 0.78 : 0.86, y: 80 },
      {
        rotateX: 0,
        rotateY: side * 5,
        rotateZ: 0,
        scale: 1,
        y: 0,
        ease: 'power1.out',
        scrollTrigger: { trigger: shot, start: 'top bottom', end: 'top 22%', scrub: 0.5 },
      },
    )
  })
})
</script>

<template>
  <section ref="root" class="shots" :class="{ 'shots--phones': phones }" aria-labelledby="shots-title">
    <div class="shots__head">
      <h2 id="shots-title">{{ t('story.shots') }}</h2>
      <p>{{ t('story.shotsNote') }}</p>
    </div>

    <ul class="shots__list" :class="{ 'swipe-row': phones }">
      <li v-for="(shot, i) in shots" :key="shot.src" class="shot" :style="{ '--n': i - (shots.length - 1) / 2 }">
        <button type="button" class="shot__button" :aria-label="t('story.enlarge', { name: text(shot.caption) })" @click="open(i)">
          <span class="shot__screen">
            <img :src="base + shot.src" :alt="text(shot.alt)" :width="shot.width" :height="shot.height" loading="lazy" decoding="async" />
          </span>
        </button>
        <p class="shot__caption">{{ text(shot.caption) }}</p>
      </li>
    </ul>

    <dialog
      ref="dialog"
      class="large"
      :class="{ 'large--phone': phones }"
      :aria-label="text(current.caption)"
      @click="onBackdrop"
      @keydown.left.prevent="step(-1)"
      @keydown.right.prevent="step(1)"
    >
      <div class="large__scroll">
        <img :src="base + current.src" :alt="text(current.alt)" :width="current.width" :height="current.height" />
      </div>
      <div class="large__bar">
        <p aria-live="polite">{{ text(current.caption) }}</p>
        <button v-if="shots.length > 1" type="button" class="button" :aria-label="t('story.shotPrev')" @click="step(-1)">←</button>
        <button v-if="shots.length > 1" type="button" class="button" :aria-label="t('story.shotNext')" @click="step(1)">→</button>
        <button type="button" class="button button--primary" autofocus @click="dialog?.close()">{{ t('story.shotClose') }}</button>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.shots {
  width: 100%;
  max-width: 1560px;
  margin-inline: auto;
  padding-inline: clamp(1rem, 3vw, 3rem);
  overflow-x: clip;
}

.shots__head {
  display: grid;
  justify-items: center;
  gap: var(--space-3);
  text-align: center;
}

.shots__head h2 {
  font-size: clamp(2.1rem, 1.2rem + 3.9vw, 5rem);
  font-weight: 790;
  font-stretch: 118%;
  letter-spacing: -0.038em;
  line-height: 1;
}

.shots__head p {
  color: var(--text-soft);
}

.shots__list {
  display: grid;
  gap: clamp(2.5rem, 5vw, 5rem) clamp(1rem, 3vw, 3rem);
  margin-top: clamp(1.5rem, 3vw, 3rem);
}

.shot {
  perspective: 1500px;
}

.shot__button {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: 18px;
  background: none;
  cursor: zoom-in;
}

.shot__screen {
  display: block;
  padding: clamp(5px, 0.7vw, 10px);
  border-radius: clamp(14px, 1.6vw, 24px);
  background-color: #1c454b;
  box-shadow:
    0 0 0 1.5px color-mix(in srgb, var(--hue) 60%, transparent) inset,
    0 60px 80px -40px rgb(1 10 12 / 0.9),
    0 0 120px -30px color-mix(in srgb, var(--hue) 45%, transparent);
  transform-style: preserve-3d;
  transition: background-color 260ms ease;
}

.shot__button:hover .shot__screen,
.shot__button:focus-visible .shot__screen {
  background-color: var(--hue);
}

.shot__screen img {
  width: 100%;
  height: auto;
  border-radius: clamp(9px, 1.1vw, 16px);
}

.shot__caption {
  max-width: none;
  margin-top: var(--space-4);
  font-size: var(--text-lg);
  font-weight: 600;
}

/* A hand of phones, fanned around a point far below. */
.shots--phones .shot {
  --spread: 1;
}

.shots--phones .shot__screen {
  padding: 7px;
  border-radius: 34px;
}

.shots--phones .shot__screen img {
  border-radius: 27px;
}

@media (max-width: 859px) {
  .shots--phones .swipe-row {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: min(64%, 270px);
    gap: var(--space-4);
    overflow-x: auto;
    padding-bottom: var(--space-5);
  }
}

@media (min-width: 860px) {
  .shots--phones .shots__list {
    display: flex;
    justify-content: center;
    gap: 0;
    padding-block: 3rem 12rem;
  }

  .shots--phones .shot {
    flex: 0 0 clamp(180px, 16.4vw, 280px);
    margin-inline: calc(-1 * clamp(18px, 2vw, 34px));
    perspective: none;
    transform: translateX(calc((1 - var(--spread)) * var(--n) * -62%)) translateY(calc(var(--n) * var(--n) * var(--spread) * 15px))
      rotate(calc(var(--n) * var(--spread) * 5.5deg));
  }

  .shots--phones .shot__screen {
    transition: transform 460ms var(--ease-spring), background-color 260ms ease;
  }

  /* The one under the pointer comes up out of the hand. */
  .shots--phones .shot:hover,
  .shots--phones .shot:focus-within {
    z-index: 2;
  }

  .shots--phones .shot__button:hover .shot__screen,
  .shots--phones .shot__button:focus-visible .shot__screen {
    transform: translateY(-34px) scale(1.05);
  }

  .shots--phones .shot__caption {
  max-width: none;
    text-align: center;
    font-size: var(--text-base);
    padding-inline: 18%;
    line-height: 1.3;
  }
}

@media (min-width: 860px) {
  .shots:not(.shots--phones) .shots__list {
    grid-template-columns: repeat(12, minmax(0, 1fr));
    align-items: start;
  }

  .shots:not(.shots--phones) .shot:first-child {
    grid-column: 2 / span 10;
  }

  .shots:not(.shots--phones) .shot:first-child .shot__caption {
  max-width: none;
    text-align: center;
  }

  .shots:not(.shots--phones) .shot:nth-child(4n + 2) {
    grid-column: 1 / span 7;
  }

  .shots:not(.shots--phones) .shot:nth-child(4n + 3) {
    grid-column: 8 / span 5;
    margin-top: 9rem;
  }

  .shots:not(.shots--phones) .shot:nth-child(4n + 4) {
    grid-column: 1 / span 5;
  }

  .shots:not(.shots--phones) .shot:nth-child(4n + 5) {
    grid-column: 6 / span 7;
    margin-top: 5rem;
  }
}

.large {
  width: min(1600px, 100vw - 1.5rem, (100dvh - 7.5rem) * 1.6);
  max-width: none;
  max-height: none;
  margin: auto;
  padding: 0;
  border: 0;
  background: none;
  color: var(--text);
}

.large::backdrop {
  background-color: rgb(3 14 16 / 0.93);
}

.large__scroll {
  overflow: auto;
  border-radius: 14px;
}

.large__scroll img {
  width: 100%;
  height: auto;
}

.large__bar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding-top: var(--space-4);
}

.large__bar p {
  flex: 1;
  max-width: none;
  font-weight: 600;
}

.large--phone {
  width: min(100vw - 2rem, (100dvh - 7.5rem) * 0.45);
  min-width: min(100vw - 2rem, 340px);
}

.large--phone .large__scroll {
  max-height: calc(100dvh - 7.5rem);
}

/* Phones: large enough to read, and pannable. */
@media (max-width: 719px) {
  .large:not(.large--phone) {
    width: 100vw;
  }

  .large:not(.large--phone) .large__scroll {
    border-radius: 0;
  }

  .large:not(.large--phone) .large__scroll img {
    width: 215vw;
    max-width: none;
  }

  .large__bar {
    padding-inline: var(--space-4);
  }
}
</style>
