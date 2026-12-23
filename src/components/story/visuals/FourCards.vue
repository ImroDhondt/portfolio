<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap, useScene } from '../scene'

/** One card per student, dealt onto the table. Mine lies face up. */
const { t } = useI18n()
const art = `${import.meta.env.BASE_URL}art/keepers-of-conflict/full.webp`
const root = ref<HTMLElement | null>(null)
useScene(root, (el) => {
  gsap.from('.seat', {
    x: (i) => 1300 - i * 120,
    y: 40,
    rotate: (i) => 80 + i * 40,
    scale: 1.15,
    stagger: 0.22,
    duration: 1,
    ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 15%', scrub: 0.5 },
  })
  gsap.from('.card--mine', {
    rotateY: 180,
    ease: 'power2.inOut',
    scrollTrigger: { trigger: el, start: 'top 32%', end: 'center 45%', scrub: 0.5 },
  })
})
</script>

<template>
  <div ref="root" class="deal" role="img" :aria-label="t('story.cards.label')">
    <div v-for="n in 4" :key="n" class="seat" :style="{ '--n': n - 2.5 }">
      <div class="card" :class="{ 'card--mine': n === 2 }">
        <div v-if="n === 2" class="card__face">
          <img :src="art" alt="" width="1600" height="900" loading="lazy" decoding="async" />
          <strong>{{ t('story.cards.me') }}</strong>
          <span>{{ t('story.cards.role') }}</span>
        </div>
        <div class="card__back">
          <svg viewBox="-50 -70 100 140" aria-hidden="true">
            <rect x="-42" y="-62" width="84" height="124" rx="7" />
            <circle r="30" />
            <circle r="21" />
            <path d="M0-44V44M-36 0H36M-30-50l6 6M30-50l-6 6M-30 50l6-6M30 50l-6-6" />
            <path class="gem" d="M0-14 9 0 0 14-9 0z" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.deal {
  display: flex;
  justify-content: center;
  gap: clamp(0.4rem, 1.4vw, 1.5rem);
  padding-block: 2rem 4rem;
}

.seat {
  flex: 0 1 290px;
  min-width: 0;
  transform: translateY(calc(var(--n) * var(--n) * 14px)) rotate(calc(var(--n) * 4deg));
  perspective: 1200px;
}

.card {
  position: relative;
  aspect-ratio: 5 / 7;
  transform-style: preserve-3d;
  transition: transform 500ms var(--ease-spring);
}

.seat:hover .card {
  transform: translateY(-14px);
}

.card__face,
.card__back {
  position: absolute;
  inset: 0;
  border: clamp(4px, 0.8vw, 11px) solid #1c454b;
  border-radius: clamp(10px, 1.7vw, 24px);
  box-shadow: 0 30px 40px -18px rgb(1 10 12 / 0.9);
  backface-visibility: hidden;
}

.card__back {
  background: radial-gradient(circle, #8c2a1c, #3f110c 78%);
}

.seat:nth-child(even) .card__back {
  background: radial-gradient(circle, #28497f, #0d1c38 78%);
}

.card--mine .card__back {
  transform: rotateY(180deg);
}

.card__back svg {
  width: 100%;
  height: 100%;
  fill: none;
  stroke: var(--hue);
  stroke-width: 1.8;
}

.card__back .gem {
  fill: var(--hue);
}

.card__face {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto auto;
  gap: 0.2em;
  padding: clamp(0.25rem, 0.6vw, 0.6rem) clamp(0.25rem, 0.6vw, 0.6rem) clamp(0.5rem, 1.2vw, 1.2rem);
  background-color: #1c454b;
  text-align: center;
}

.card__face img {
  width: 100%;
  height: 100%;
  margin-bottom: 0.5em;
  object-fit: cover;
  object-position: 47% 50%;
  border: 2px solid var(--hue);
  border-radius: clamp(6px, 1.1vw, 16px);
}

.card__face strong {
  font-size: clamp(1.1rem, 2.7vw, 2.9rem);
  font-weight: 830;
  font-stretch: 118%;
  letter-spacing: -0.05em;
  line-height: 1;
}

.card__face span {
  font-size: clamp(0.72rem, 0.5rem + 0.8vw, 1.25rem);
  font-weight: 600;
  color: var(--hue);
}

/* Phones: the cards overlap, with mine on top. */
@media (max-width: 719px) {
  .deal {
    gap: 0;
  }

  .seat {
    flex: 0 0 148px;
    margin-inline: -30px;
  }

  .seat:nth-child(2) {
    z-index: 1;
  }
}
</style>
