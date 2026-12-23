<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap } from 'gsap'
import { useLocale } from '@/composables/useLocale'
import { archiveEntry } from '@/data/archive'
import { featuredProjects } from '@/data/projects'
import { profile } from '@/data/profile'
import { prefersStill } from '@/three/support'
import { suits } from '@/components/skills/suits'
import MonogramEmblem from './MonogramEmblem.vue'

/**
 * Imro's own card. It leans towards the pointer, which also moves the foil
 * and the layers in the window. The back holds the facts.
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

/** All ten suits, once: the foil shines through this pattern. */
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

const middle = (featuredProjects.length - 1) / 2

function turn() {
  back.value = !back.value
  const goal = turnedBy.value + (back.value ? 180 : -180)
  if (prefersStill()) {
    turnedBy.value = goal
    gsap.set(body.value, { rotationY: goal })
    return
  }
  gsap.timeline()
    .to(body.value, { rotationY: goal, duration: 1, ease: 'back.out(1.15)', overwrite: true })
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

  // Until someone moves it, the card sways so the foil shows itself.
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
    y: 260,
    rotation: 16,
    scale: 0.8,
    opacity: 0,
    duration: 1.2,
    ease: 'expo.out',
    clearProps: 'transform,opacity',
  })
  gsap.from(stage.value!.querySelectorAll('.fan__card'), {
    rotation: 0,
    duration: 1.1,
    delay: 0.45,
    ease: 'back.out(1.5)',
    clearProps: 'transform',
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
              <div class="rays"></div>
              <div class="foil"></div>
              <div class="fan" aria-hidden="true">
                <img
                  v-for="(project, i) in featuredProjects"
                  :key="project.slug"
                  class="fan__card"
                  :src="`${base}art/${project.slug}/small.webp`"
                  alt=""
                  :style="{ '--i': i - middle, '--hue': archiveEntry(project.slug).hue }"
                />
              </div>
              <div class="floor"></div>
            </div>
            <MonogramEmblem class="monogram" />
            <span class="gem" aria-hidden="true"></span>
            <div class="plate">
              <p class="plate__name">{{ profile.name }}</p>
              <p class="plate__class">{{ text(profile.role) }}</p>
              <p class="plate__line">{{ text(profile.availabilityShort) }}</p>
            </div>
            <div class="glare" aria-hidden="true"></div>
          </div>

          <div class="face rear" :inert="!back" :aria-hidden="!back">
            <div class="rear__pattern" aria-hidden="true"></div>
            <MonogramEmblem class="rear__mark" />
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
  background:
    linear-gradient(150deg, #47878d 0, #1b4e56 16%, #0d2f35 46%, #174850 72%, #0b2a30);
  box-shadow:
    inset 0 0 0 1.5px rgb(190 255 246 / 0.4),
    inset 0 3px 4px rgb(255 255 255 / 0.25),
    inset 0 -4px 6px rgb(0 0 0 / 0.45),
    calc(var(--x) * -22px) calc(34px + var(--y) * -14px) 60px -14px rgb(0 0 0 / 0.75);
}

/* The metal of the front carries a thin rainbow that slides with the card. */
.front {
  transform-style: preserve-3d;
  background:
    linear-gradient(
        115deg,
        transparent 20%,
        #ff9ccb80 32%,
        #ffe9a680 40%,
        #9dffe080 48%,
        #9cc4ff80 56%,
        #d5b3ff80 64%,
        transparent 78%
      )
      calc(50% + var(--x) * 50%) calc(50% + var(--y) * 50%) / 240% 240%,
    linear-gradient(150deg, #47878d 0, #1b4e56 16%, #0d2f35 46%, #174850 72%, #0b2a30);
}

.rear {
  transform: rotateY(180deg);
}

/* Window --------------------------------------------------------------- */

.window {
  position: absolute;
  inset: 5cqw 5cqw 39.2cqw;
  overflow: hidden;
  border: 0.9cqw solid var(--cyan);
  border-radius: 4cqw;
  background: radial-gradient(circle at 50% 42%, #2ba79d, #0b4a50 46%, #04191d 82%);
  box-shadow:
    0 0 0 0.6cqw #04191d,
    inset 0 0 8cqw rgb(0 0 0 / 0.7);
}

.rays {
  position: absolute;
  inset: -30%;
  background: repeating-conic-gradient(from 3deg at 50% 47%, rgb(150 255 240 / 0.2) 0 5deg, transparent 5deg 15deg);
  mask: radial-gradient(circle at 50% 47%, #000 10%, transparent 58%);
  translate: calc(var(--x) * 2cqw) calc(var(--y) * 2cqw);
}

.fan {
  position: absolute;
  left: 50%;
  top: 11cqw;
  translate: calc(var(--x) * -1.8cqw) calc(var(--y) * -1.5cqw);
}

.fan__card {
  position: absolute;
  left: -15cqw;
  width: 30cqw;
  max-width: none;
  height: 42cqw;
  object-fit: cover;
  border: 0.8cqw solid color-mix(in oklab, var(--hue) 75%, #0b2c31);
  border-radius: 2.5cqw;
  box-shadow: 0 1.5cqw 4cqw rgb(0 0 0 / 0.55);
  transform-origin: 50% 175%;
  transform: rotate(calc(var(--i) * 12.5deg));
}

.floor {
  position: absolute;
  inset: 45% 0 0;
  background: linear-gradient(transparent, #03171bd9 58%, #03171b);
}

.monogram {
  position: absolute;
  left: 22cqw;
  top: 42cqw;
  width: 56cqw;
  filter: drop-shadow(0 3cqw 4cqw rgb(0 0 0 / 0.6));
  transform: translateZ(46px);
}

.gem {
  position: absolute;
  left: 50%;
  bottom: 35.4cqw;
  width: 15cqw;
  height: 7.6cqw;
  margin-left: -7.5cqw;
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
  background: conic-gradient(from 0deg at 50% 50%, #2cb4a8 0 25%, #0f6b6b 0 50%, #3fd3c4 0 75%, #d6fffa 0);
}

/* Name plate ------------------------------------------------------------- */

.plate {
  position: absolute;
  inset: auto 6cqw 5.5cqw;
  display: grid;
  align-content: center;
  justify-items: center;
  height: 29.5cqw;
  border-radius: 3cqw;
  background: linear-gradient(#0a2a30, #0f383f);
  box-shadow:
    0 0 0 1px rgb(160 240 230 / 0.45),
    0 0 0 0.9cqw #0b2c32,
    0 0 0 1.15cqw rgb(160 240 230 / 0.28),
    inset 0 1cqw 3cqw rgb(0 0 0 / 0.5);
  text-align: center;
}

.plate__name {
  font-size: 10.5cqw;
  font-weight: 820;
  font-stretch: 116%;
  line-height: 1;
  letter-spacing: -0.04em;
  white-space: nowrap;
}

.plate__class {
  margin-top: 2.2cqw;
  font-size: 4.2cqw;
  font-weight: 650;
  line-height: 1.2;
  color: var(--cyan);
}

.plate__line {
  margin-top: 1.6cqw;
  font-size: max(3.3cqw, 0.75rem);
  line-height: 1.3;
  color: var(--text-soft);
}

/* Foil ----------------------------------------------------------------- */

.foil {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    115deg,
    #ff7ab8 0,
    #ffe08a 9%,
    #7dffd6 18%,
    #7ab6ff 27%,
    #c79bff 36%,
    #ff7ab8 45%
  );
  background-size: 260% 260%;
  background-position: calc(50% + var(--x) * 45%) calc(50% + var(--y) * 45%);
  /* The suits only show where the light falls. */
  mask:
    var(--suits) 0 0 / 34cqw auto,
    radial-gradient(circle at calc(50% + var(--x) * 45%) calc(45% + var(--y) * 45%), #000, #0004 45%, #0002);
  mask-composite: intersect;
  opacity: 0.8;
}

.glare {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(
    circle at calc(50% + var(--x) * 45%) calc(50% + var(--y) * 45%),
    rgb(214 255 250 / 0.34),
    rgb(214 255 250 / 0.07) 34%,
    transparent 58%
  );
  opacity: 0.4;
}

/* Back ------------------------------------------------------------------- */

.rear__pattern {
  position: absolute;
  inset: 3.5cqw;
  border: 0.8cqw solid var(--cyan);
  border-radius: 4cqw;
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

/* Struck into the back like a watermark. */
.rear__mark {
  position: absolute;
  right: 9cqw;
  top: 8cqw;
  width: 17cqw;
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
