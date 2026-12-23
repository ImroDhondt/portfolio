<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { prefersStill, useOnScreen } from '../scene'

/** An action on its way through the workflow. The barrier only opens for a verified one. */
type State = 'ready' | 'moving' | 'done' | 'refused'

const { t } = useI18n()
const scene = `${import.meta.env.BASE_URL}art/qhse-platform/wide.webp`
const root = ref<HTMLElement | null>(null)
/** Position on the road, 0 to 1. The barrier stands at 0.7. */
const at = ref(1)
const open = ref(true)
const state = ref<State>('done')
let timers: number[] = []
let played = false

function later(ms: number, run: () => void) {
  timers.push(window.setTimeout(run, prefersStill() ? 0 : ms))
}

function reset() {
  timers.forEach((id) => window.clearTimeout(id))
  timers = []
  open.value = false
}

function follow() {
  reset()
  at.value = 0
  state.value = 'moving'
  later(500, () => (at.value = 0.46))
  later(1700, () => (open.value = true))
  later(2300, () => (at.value = 1))
  later(3300, () => (state.value = 'done'))
}

function skip() {
  reset()
  at.value = 0.46
  state.value = 'moving'
  later(600, () => (at.value = 0.655))
  later(1250, () => {
    state.value = 'refused'
    at.value = 0.46
  })
}

useOnScreen(root, (seen) => {
  if (!seen || played || prefersStill()) return
  played = true
  follow()
})
onBeforeUnmount(() => timers.forEach((id) => window.clearTimeout(id)))
</script>

<template>
  <div ref="root" class="road" :class="[`road--${state}`, { 'road--open': open }]" :style="{ '--at': at }">
    <div class="road__track">
      <img class="road__scene" :src="scene" alt="" width="1600" height="900" loading="lazy" decoding="async" />
      <ol class="road__stops">
        <li>{{ t('story.gates.finding') }}</li>
        <li>{{ t('story.gates.action') }}</li>
        <li>{{ t('story.gates.verified') }}</li>
      </ol>
      <div class="road__line" aria-hidden="true"><span></span></div>
      <div class="barrier" aria-hidden="true">
        <span class="barrier__name">{{ t('story.gates.gate') }}</span>
        <span class="barrier__post"></span>
        <span class="barrier__arm"></span>
      </div>
      <div class="pass" aria-hidden="true">
        <i></i><i></i><i></i>
        <b>{{ state === 'refused' ? '✕' : '✓' }}</b>
      </div>
    </div>
    <div class="road__foot">
      <div class="road__buttons">
        <button type="button" class="button button--primary" @click="follow">{{ t('story.gates.follow') }}</button>
        <button type="button" class="button" @click="skip">{{ t('story.gates.skip') }}</button>
      </div>
      <p class="road__status" role="status">{{ t(`story.gates.${state}`) }}</p>
    </div>
  </div>
</template>

<style scoped>
.road__track {
  position: relative;
  height: clamp(400px, 36vw, 540px);
  border-radius: clamp(24px, 3.4vw, 48px);
  background-color: #0a2b30;
  overflow: hidden;
}

/* The hall from the artwork, out of focus, with the road in front of it. */
.road__scene {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(9px) brightness(0.42);
  transform: scale(1.06);
}

.road__track::after {
  content: '';
  position: absolute;
  inset: 56% 0 0;
  background: linear-gradient(to bottom, #1d5a5a 0 4px, #0c3337 4px 62%, #1d5a5a 62% calc(62% + 4px), #0a262a calc(62% + 4px));
}

.road__stops li {
  position: absolute;
  top: clamp(1.5rem, 3vw, 2.75rem);
  font-size: clamp(1.4rem, 0.8rem + 1.7vw, 2.6rem);
  font-weight: 780;
  font-stretch: 116%;
  letter-spacing: -0.035em;
  line-height: 1;
}

.road__stops li:nth-child(1) {
  left: 4%;
}

.road__stops li:nth-child(2) {
  left: 36%;
}

.road__stops li:nth-child(3) {
  right: 4%;
  color: var(--hue);
}

.road__line {
  z-index: 1;
  position: absolute;
  inset: 70% 0 auto;
  height: 6px;
  background: repeating-linear-gradient(to right, rgb(238 247 244 / 0.26) 0 34px, transparent 34px 68px);
}

/* The action itself, as a card. */
.pass {
  position: absolute;
  z-index: 2;
  left: calc(4% + var(--at) * 76%);
  bottom: 14%;
  display: grid;
  align-content: start;
  gap: 9px;
  width: clamp(104px, 11.5vw, 170px);
  aspect-ratio: 5 / 6.6;
  padding: clamp(14px, 1.5vw, 22px);
  border-radius: 16px;
  background-color: var(--text);
  box-shadow: 0 26px 34px -14px rgb(1 10 12 / 0.9);
  transform: rotate(-3deg);
  transition: left 950ms cubic-bezier(0.5, 0, 0.2, 1);
}

.pass::before {
  content: '';
  position: absolute;
  top: -9px;
  left: 50%;
  width: 44%;
  height: 20px;
  border-radius: 7px 7px 4px 4px;
  background: linear-gradient(#5c7f80, #274a4d);
  transform: translateX(-50%);
}

.pass i {
  height: 9px;
  border-radius: 5px;
  background-color: #9db8b5;
}

.pass i:first-child {
  width: 62%;
  background-color: #14444a;
}

.pass i:nth-child(3) {
  width: 78%;
}

.pass b {
  position: absolute;
  right: 12%;
  bottom: 9%;
  display: grid;
  place-items: center;
  width: 46%;
  aspect-ratio: 1;
  border: 4px solid currentColor;
  border-radius: 50%;
  color: #00806f;
  font-size: clamp(1.4rem, 2.4vw, 2.2rem);
  line-height: 1;
  opacity: 0;
  transform: scale(1.9) rotate(20deg);
}

.road--done .pass b,
.road--refused .pass b {
  opacity: 1;
  transform: rotate(-14deg);
  transition: transform 300ms var(--ease-spring), opacity 120ms ease;
}

.road--refused .pass b {
  color: #c4203a;
}

.barrier {
  z-index: 1;
  position: absolute;
  left: 72.5%;
  bottom: 13%;
  height: 52%;
}

.barrier__name {
  position: absolute;
  top: calc(100% + 0.5rem);
  right: 0;
  transform: translateX(50%);
  font-weight: 650;
  color: var(--text-soft);
}

.barrier__post {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 20px;
  height: 100%;
  border-radius: 8px 8px 3px 3px;
  background-color: #0b2a2f;
  box-shadow: inset 0 26px 0 -8px var(--error);
  transition: box-shadow 300ms ease;
}

.road--open .barrier__post {
  box-shadow: inset 0 26px 0 -8px var(--hue);
}

/* The arm closes the road and swings up when it opens. */
.barrier__arm {
  position: absolute;
  right: 3px;
  bottom: calc(100% - 46px);
  width: 14px;
  height: 0;
}

.barrier__arm::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 14px;
  height: clamp(130px, 14.5vw, 215px);
  border-radius: 7px;
  background: repeating-linear-gradient(to bottom, #eef7f4 0 22px, var(--error) 22px 44px);
  transform-origin: 50% 7px;
  transition: transform 620ms var(--ease-spring);
}

.road--open .barrier__arm::before {
  transform: rotate(-168deg);
}

.road--refused .barrier__arm::before {
  animation: hit 420ms ease;
}

@keyframes hit {
  30% {
    transform: rotate(-9deg);
  }
  65% {
    transform: rotate(5deg);
  }
}

.road__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4) var(--space-6);
  margin-top: var(--space-5);
}

.road__buttons {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.road__status {
  font-size: var(--text-lg);
  font-weight: 600;
}

.road--refused .road__status {
  color: var(--error);
}

@media (max-width: 719px) {
  .road__stops li {
    width: 30%;
    font-size: 0.86rem;
    font-stretch: 100%;
    letter-spacing: -0.01em;
    line-height: 1.2;
  }

  .road__stops li:nth-child(3) {
    text-align: right;
  }

  .pass {
    left: calc(3% + var(--at) * 66%);
    width: 92px;
    padding: 12px;
  }

  .barrier {
    left: 70%;
    height: 46%;
  }
}
</style>
