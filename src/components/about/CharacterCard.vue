<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap } from 'gsap'
import { useLocale } from '@/composables/useLocale'
import { profile } from '@/data/profile'
import { prefersStill } from '@/three/support'
import { suits } from '@/components/skills/suits'

/**
 * Imro's own card, made like the project cards: one scene, here his desk with
 * the figure of every project on it. It leans towards the pointer and the
 * figures move a little ahead of the room. The back holds the facts.
 */
const { t } = useI18n()
const { text } = useLocale()
const base = import.meta.env.BASE_URL

const stage = ref<HTMLElement | null>(null)
const lean = ref<HTMLElement | null>(null)
const body = ref<HTMLElement | null>(null)
const back = ref(false)
const abort = new AbortController()
const turnedBy = { value: 0 }
let steer: ((x: number, y: number) => void) | undefined
let idle: gsap.core.Tween | undefined

/** All ten suits, once: printed on the back. */
const pattern = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 64" width="160" height="64">${Object.values(suits)
    .map(({ mark }, i) => {
      const row = Math.floor(i / 5)
      const x = ((i % 5) * 32 + 5 + row * 16) % 160
      // The mark on the seam is drawn twice, so the pattern repeats cleanly.
      return [x, x - 160]
        .map((at) => `<path fill-rule="evenodd" transform="translate(${at} ${row * 32 + 5}) scale(.8)" d="${mark}"/>`)
        .join('')
    })
    .join('')}</svg>`,
)}")`

function turn() {
  back.value = !back.value
  const goal = turnedBy.value + (back.value ? 180 : -180)
  if (prefersStill()) {
    turnedBy.value = goal
    gsap.set(body.value, { rotationY: goal })
    return
  }
  gsap.timeline()
    .to(body.value, { rotationY: goal, duration: 1, ease: 'power3.out', overwrite: true })
    .fromTo(lean.value, { z: 0 }, { z: 90, duration: 0.3, yoyo: true, repeat: 1, ease: 'power2.inOut' }, 0)
  turnedBy.value = goal
}

onMounted(() => {
  gsap.set(body.value, { rotationY: 0 })
  if (prefersStill()) return
  const card = lean.value!
  const pointer = { x: 0, y: 0 }
  const paint = () => {
    card.style.setProperty('--x', pointer.x.toFixed(3))
    card.style.setProperty('--y', pointer.y.toFixed(3))
  }
  steer = (x, y) => gsap.to(pointer, { x, y, duration: 0.7, ease: 'power3.out', overwrite: true, onUpdate: paint })

  // Until someone moves it, the card sways a little.
  const sway = () => {
    idle = gsap.to(pointer, { x: 0.55, y: -0.4, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: paint })
  }
  pointer.x = -0.55
  pointer.y = 0.35
  sway()

  const { signal } = abort
  stage.value!.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return
      idle?.kill()
      const box = stage.value!.getBoundingClientRect()
      steer?.(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1)
    },
    { signal, passive: true },
  )
  stage.value!.addEventListener('pointerleave', () => steer?.(0, 0), { signal })

  gsap.from(stage.value, {
    y: 90,
    rotation: 5,
    opacity: 0,
    duration: 1.2,
    ease: 'expo.out',
    clearProps: 'transform,opacity',
  })
  // No reason to keep swaying off screen.
  const watcher = new IntersectionObserver(([entry]) => idle?.paused(!entry?.isIntersecting))
  watcher.observe(stage.value!)
  signal.addEventListener('abort', () => watcher.disconnect())
})

onBeforeUnmount(() => {
  abort.abort()
  idle?.kill()
  gsap.killTweensOf([stage.value, lean.value, body.value].filter(Boolean))
})
</script>

<template>
  <div class="character" role="group" :aria-label="t('aboutPage.cardLabel')">
    <div ref="stage" class="stage" @click="turn">
      <div ref="lean" class="lean">
        <div ref="body" class="body" :style="{ '--suits': pattern }">
          <div class="face front" :inert="back" :aria-hidden="back">
            <div class="window">
              <img class="scene" :src="`${base}about/desk.webp`" alt="" width="1000" height="1430" decoding="async" />
            </div>
            <div class="frame" aria-hidden="true"></div>
            <div class="figures">
              <img class="scene scene--near" :src="`${base}about/desk-figures.webp`" alt="" width="1000" height="1430" decoding="async" />
            </div>
            <div class="plate">
              <p class="plate__name">{{ profile.name }}</p>
              <p class="plate__class">{{ text(profile.role) }}</p>
              <p class="plate__line">{{ text(profile.availabilityShort) }}</p>
            </div>
            <div class="glare" aria-hidden="true"></div>
          </div>

          <div class="face rear" :inert="!back" :aria-hidden="!back">
            <div class="rear__pattern" aria-hidden="true"></div>
            <dl class="facts">
              <div>
                <dt>{{ t('about.school') }}</dt>
                <dd>{{ profile.school }}</dd>
              </div>
              <div>
                <dt>{{ t('about.programme') }}</dt>
                <dd>{{ text(profile.programme) }}</dd>
              </div>
              <div>
                <dt>{{ t('about.started') }}</dt>
                <dd>{{ profile.studyStart }}</dd>
              </div>
              <div>
                <dt>{{ t('about.graduation') }}</dt>
                <dd>{{ text(profile.expectedGraduation) }}</dd>
              </div>
              <div>
                <dt>{{ t('about.location') }}</dt>
                <dd>{{ text(profile.location) }}</dd>
              </div>
              <div>
                <dt>{{ t('aboutPage.available') }}</dt>
                <dd>{{ text(profile.availabilityShort) }}</dd>
              </div>
            </dl>
            <div class="glare" aria-hidden="true"></div>
          </div>
        </div>
      </div>
    </div>
    <button type="button" class="turn" :aria-pressed="back" @click="turn">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" />
      </svg>
      {{ back ? t('aboutPage.turnBack') : t('aboutPage.turnOver') }}
    </button>
  </div>
</template>

<style scoped>
.character {
  display: grid;
  justify-items: center;
  gap: var(--space-4);
}

.stage {
  width: min(100%, 25rem);
  aspect-ratio: 2 / 2.86;
  container-type: inline-size;
  perspective: 1300px;
  cursor: pointer;
}

.lean {
  --x: 0;
  --y: 0;
  height: 100%;
  transform-style: preserve-3d;
  rotate: y calc(var(--x) * 15deg);
}

.body {
  position: relative;
  height: 100%;
  transform-style: preserve-3d;
  rotate: x calc(var(--y) * -12deg);
}

.face {
  position: absolute;
  inset: 0;
  border-radius: 5.5cqw;
  backface-visibility: hidden;
  background: linear-gradient(160deg, #1d535a, #0b2c31 30%, #08262a);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.16),
    calc(var(--x) * -18px) calc(30px + var(--y) * -12px) 56px -16px rgb(1 10 12 / 0.85);
}

.rear {
  transform: rotateY(180deg);
}

/* Scene ------------------------------------------------------------------ */

.window {
  position: absolute;
  inset: 2.4cqw;
  overflow: hidden;
  border-radius: 3.4cqw;
  background: #0b262b;
}

.frame {
  position: absolute;
  inset: calc(2.4cqw - 1px);
  border: 1.5px solid color-mix(in srgb, var(--cyan) 55%, transparent);
  border-radius: 3.5cqw;
}

.figures {
  position: absolute;
  inset: 2.4cqw;
  overflow: hidden;
  border-radius: 3.4cqw;
}

/* A little larger than the window, so moving it never shows an edge. */
.scene {
  position: absolute;
  inset: -2%;
  width: 104%;
  max-width: none;
  height: 104%;
  object-fit: cover;
  translate: calc(var(--x) * -0.7cqw) calc(var(--y) * -0.5cqw);
}

.scene--near {
  translate: calc(var(--x) * 0.9cqw) calc(var(--y) * 0.6cqw);
}

/* Name ------------------------------------------------------------------- */

.plate {
  position: absolute;
  inset: auto 2.4cqw 2.4cqw;
  padding: 22cqw 5cqw 5.5cqw;
  border-radius: 0 0 3.4cqw 3.4cqw;
  background: linear-gradient(transparent, rgb(6 25 28 / 0.82) 42%, #06191c 72%);
}

.plate__name {
  font-size: 10.5cqw;
  font-weight: 820;
  font-stretch: 122%;
  line-height: 1;
  letter-spacing: -0.03em;
  white-space: nowrap;
}

.plate__class {
  margin-top: 2.4cqw;
  font-size: max(4.1cqw, 0.875rem);
  font-weight: 650;
  line-height: 1.25;
  color: var(--cyan);
}

.plate__line {
  margin-top: 1cqw;
  font-size: max(3.6cqw, 0.8125rem);
  line-height: 1.35;
  color: var(--text-soft);
}

.glare {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(
    circle at calc(50% + var(--x) * 45%) calc(50% + var(--y) * 45%),
    rgb(214 255 250 / 0.2),
    rgb(214 255 250 / 0.07) 34%,
    transparent 58%
  );
  opacity: 0.4;
}

/* Back ------------------------------------------------------------------- */

.rear__pattern {
  position: absolute;
  inset: 2.4cqw;
  border: 1.5px solid color-mix(in srgb, var(--cyan) 55%, transparent);
  border-radius: 3.4cqw;
  background: #0a2d33;
  overflow: hidden;
}

.rear__pattern::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--cyan);
  mask: var(--suits) 0 0 / 40cqw auto;
  opacity: 0.09;
}

.facts {
  position: absolute;
  inset: 8cqw;
  display: grid;
  align-content: space-between;
}

.facts > div {
  padding-bottom: 2.2cqw;
  border-bottom: 1px solid rgb(150 230 220 / 0.25);
}

.facts > div:last-child {
  border: 0;
}

.facts dt {
  font-size: max(3.4cqw, 0.75rem);
  font-weight: 600;
  color: var(--cyan);
}

.facts dd {
  margin: 0;
  font-size: 4.6cqw;
  font-weight: 680;
  font-stretch: 106%;
  line-height: 1.22;
  letter-spacing: -0.01em;
}

.turn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 0 var(--space-5);
  border: 0;
  border-radius: 12px;
  background: linear-gradient(#2b6068, #174249);
  box-shadow:
    inset 0 1px 0 rgb(214 255 248 / 0.4),
    0 8px 18px -8px rgb(0 0 0 / 0.8);
  font-weight: 650;
  cursor: pointer;
}

.turn svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: var(--cyan);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: rotate 420ms var(--ease-out);
}

.turn:hover svg {
  rotate: 180deg;
}
</style>
