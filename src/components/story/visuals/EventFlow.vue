<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { prefersStill, useOnScreen } from '../scene'

/**
 * The booking flow between the two services, with the real event names. The
 * reader chooses whether the payment works.
 */
type Outcome = 'success' | 'fail'
const STEPS = {
  success: ['reserve', 'opened', 'order', 'paid'],
  fail: ['reserve', 'opened', 'order', 'failed', 'released'],
} as const

const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const outcome = ref<Outcome>('success')
const steps = computed<readonly string[]>(() => STEPS[outcome.value])
/** Steps that have happened. Complete by default, so nothing depends on motion. */
const done = ref(4)
const reached = (step: string) => {
  const at = steps.value.indexOf(step)
  return at >= 0 && done.value > at
}
const event = computed(() => (reached('failed') ? 'PaymentFailed' : 'BookingOpened'))

let timer = 0
let played = false

function play(next: Outcome) {
  window.clearTimeout(timer)
  outcome.value = next
  if (prefersStill()) {
    done.value = STEPS[next].length
    return
  }
  done.value = 0
  const tick = () => {
    if (++done.value < STEPS[next].length) timer = window.setTimeout(tick, 1150)
  }
  timer = window.setTimeout(tick, 350)
}

useOnScreen(root, (seen) => {
  if (!seen || played) return
  played = true
  play('success')
})
onBeforeUnmount(() => window.clearTimeout(timer))

const seats = Array.from({ length: 60 }, (_, i) => ({
  held: Math.floor(i / 10) === 3 && i % 10 > 3 && i % 10 < 7,
  // The rows bend around the screen.
  bend: Math.pow(Math.abs((i % 10) - 4.5) / 4.5, 2) * -10,
}))
</script>

<template>
  <div ref="root" class="flow">
    <div class="flow__stage" aria-hidden="true">
      <div class="hall">
        <p class="flow__name">{{ t('story.events.movies') }}</p>
        <div class="hall__screen"></div>
        <div class="hall__seats">
          <span
            v-for="(seat, i) in seats"
            :key="i"
            class="seat"
            :class="{ 'seat--held': seat.held && reached('reserve') && !reached('released') }"
            :style="{ '--bend': `${seat.bend}px` }"
          ></span>
        </div>
      </div>

      <div class="wire" :class="{ 'wire--there': reached('opened') && !reached('failed'), 'wire--back': reached('failed') }">
        <p class="wire__name">{{ t('story.events.exchange') }}</p>
        <span class="wire__track"></span>
        <span class="wire__event" :class="{ 'wire__event--on': reached('opened') }">{{ event }}</span>
      </div>

      <div class="till">
        <p class="flow__name">{{ t('story.events.ticketing') }}</p>
        <div class="till__slot">
          <div class="slip" :class="{ 'slip--on': reached('order') }">
            <span>{{ t('story.events.order') }}</span>
            <i></i><i></i>
          </div>
          <div class="slip" :class="{ 'slip--on': reached('paid') || reached('failed'), 'slip--bad': reached('failed') }">
            <span>{{ t('story.events.payment') }}</span>
            <b>{{ reached('failed') ? '✕' : '✓' }}</b>
          </div>
          <div class="till__tickets" :class="{ 'till__tickets--on': reached('paid') }">
            <span v-for="n in 3" :key="n" class="ticket" :style="{ '--n': n }">{{ t('story.events.tickets') }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="flow__foot">
      <div class="flow__choice">
        <button type="button" class="button" :class="{ 'button--on': outcome === 'success' }" :aria-pressed="outcome === 'success'" @click="play('success')">
          {{ t('story.events.success') }}
        </button>
        <button type="button" class="button" :class="{ 'button--on': outcome === 'fail' }" :aria-pressed="outcome === 'fail'" @click="play('fail')">
          {{ t('story.events.fail') }}
        </button>
      </div>
      <ol class="flow__steps">
        <li v-for="(step, i) in steps" :key="step" :class="{ now: done === i + 1, past: done > i + 1 }">
          {{ t(`story.events.steps.${step}`) }}
        </li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
.flow__stage {
  display: grid;
}

.flow__name {
  font-size: clamp(1.25rem, 1rem + 1vw, 1.9rem);
  font-weight: 750;
  font-stretch: 115%;
  letter-spacing: -0.025em;
}

.hall,
.till {
  padding: clamp(1.25rem, 2.4vw, 2.25rem);
  border-radius: clamp(20px, 2.4vw, 32px);
}

.hall {
  background: radial-gradient(ellipse 90% 60% at 50% 22%, color-mix(in srgb, var(--hue) 38%, #0a1f33), #081a26);
}

.till {
  background-color: color-mix(in srgb, var(--hue) 14%, #0b2529);
}

.hall__screen {
  height: 12px;
  margin: var(--space-5) 8% var(--space-6);
  border-radius: 50% 50% 4px 4px / 100% 100% 4px 4px;
  background-color: #dce8ff;
  box-shadow: 0 14px 60px 8px color-mix(in srgb, var(--hue) 75%, transparent);
}

.hall__seats {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: clamp(6px, 0.8vw, 12px);
  padding-top: 12px;
}

.seat {
  aspect-ratio: 1 / 0.86;
  border-radius: 34% 34% 18% 18%;
  background-color: color-mix(in srgb, var(--hue) 30%, #0c2236);
  box-shadow: inset 0 -5px 0 rgb(3 14 24 / 0.45);
  transform: translateY(var(--bend));
  transition: background-color 420ms ease, transform 520ms var(--ease-spring);
}

.seat--held {
  background-color: #fff3cf;
  transform: translateY(calc(var(--bend) - 5px)) scale(1.12);
}

/* The road between the services: down on phones, sideways on wide screens. */
.wire {
  position: relative;
  min-height: 170px;
}

.wire__track {
  position: absolute;
  inset: 0 auto 0 50%;
  width: 4px;
  margin-left: -2px;
  background: repeating-linear-gradient(to bottom, var(--hue) 0 10px, transparent 10px 20px);
}

.wire__name {
  position: absolute;
  left: calc(50% + 1.25rem);
  top: calc(50% - 0.8em);
  font-size: var(--text-sm);
  color: var(--text-soft);
}

.wire__event {
  position: absolute;
  top: 0;
  left: 50%;
  z-index: 1;
  padding: var(--space-3) var(--space-4);
  border-radius: 10px;
  background-color: var(--hue);
  color: var(--bg);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  font-weight: 700;
  white-space: nowrap;
  opacity: 0;
  transform: translate(-50%, -50%) rotate(-4deg);
  box-shadow: 0 16px 30px -12px rgb(1 10 12 / 0.9);
}

.wire__event--on {
  opacity: 1;
}

.wire--there .wire__event {
  top: 100%;
  transform: translate(-50%, -50%) rotate(3deg);
  transition: top 1s var(--ease-out), transform 1s var(--ease-out);
}

.wire--back .wire__event {
  background-color: var(--error);
  transition: top 1s var(--ease-out), background-color 200ms ease;
}

.till__slot {
  display: grid;
  gap: var(--space-4);
  margin-top: var(--space-5);
}

.slip {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  min-height: clamp(58px, 6vw, 84px);
  padding-inline: var(--space-5);
  border: 2px dashed color-mix(in srgb, var(--hue) 45%, transparent);
  border-radius: 14px;
  color: var(--text-soft);
  font-size: var(--text-lg);
  font-weight: 650;
  transition: background-color 380ms ease, color 380ms ease, border-color 380ms ease;
}

.slip i {
  height: 8px;
  flex: 0 1 90px;
  border-radius: 4px;
  background-color: currentColor;
  opacity: 0.35;
}

.slip i + i {
  flex-basis: 46px;
}

.slip b {
  margin-left: auto;
  font-size: 1.6em;
  opacity: 0;
}

.slip--on {
  border-color: transparent;
  border-style: solid;
  background-color: #e6eeff;
  color: #0a1f33;
}

.slip--on b {
  opacity: 1;
}

.slip--bad {
  background-color: var(--error);
}

.till__tickets {
  position: relative;
  height: clamp(110px, 11vw, 150px);
  overflow: hidden;
}

.ticket {
  position: absolute;
  left: calc((var(--n) - 1) * 27%);
  top: 14px;
  display: grid;
  place-items: center;
  width: 42%;
  height: 76%;
  background:
    radial-gradient(circle at 0 50%, transparent 11px, #fff3cf 12px) left / 51% 100% no-repeat,
    radial-gradient(circle at 100% 50%, transparent 11px, #fff3cf 12px) right / 51% 100% no-repeat;
  color: #3b2c00;
  font-weight: 750;
  filter: drop-shadow(0 8px 10px rgb(1 10 12 / 0.45));
  transform: translateY(130%) rotate(calc((var(--n) - 2) * 5deg));
}

.till__tickets--on .ticket {
  transform: rotate(calc((var(--n) - 2) * 5deg));
  transition: transform 700ms var(--ease-spring) calc(var(--n) * 110ms);
}

.flow__foot {
  display: grid;
  gap: var(--space-5) var(--space-7);
  margin-top: var(--space-6);
}

.flow__choice {
  display: flex;
  flex-wrap: wrap;
  align-content: start;
  gap: var(--space-3);
}

.button--on {
  border-color: var(--hue);
  background-color: var(--hue);
  color: var(--bg);
}

.flow__steps {
  display: grid;
  gap: var(--space-2) var(--space-5);
}

.flow__steps li {
  padding-top: var(--space-3);
  border-top: 3px solid var(--border);
  color: var(--text-soft);
  transition: border-color 300ms ease, color 300ms ease;
}

.flow__steps .past {
  border-color: color-mix(in srgb, var(--hue) 55%, var(--border));
}

.flow__steps .now {
  border-color: var(--hue);
  color: var(--text);
}

@media (min-width: 900px) {
  .flow__stage {
    grid-template-columns: minmax(0, 1.1fr) minmax(190px, 0.62fr) minmax(0, 1fr);
  }

  .wire__track {
    inset: 50% 0 auto;
    width: auto;
    height: 4px;
    margin: -2px 0 0;
    background: repeating-linear-gradient(to right, var(--hue) 0 10px, transparent 10px 20px);
  }

  .wire__name {
    left: 0;
    right: 0;
    top: calc(50% + 2.4rem);
    text-align: center;
  }

  .wire .wire__event {
    top: 50%;
    left: 0;
  }

  .wire--there .wire__event {
    left: 100%;
    transition: left 1s var(--ease-out), transform 1s var(--ease-out);
  }

  .wire--back .wire__event {
    transition: left 1s var(--ease-out), background-color 200ms ease;
  }

  .flow__steps {
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
  }
}
</style>
