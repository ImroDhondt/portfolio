<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap, useScene } from '../scene'

/** A week of slots. An activity that overlaps is refused before it is sent. */
const DAYS = 7
const SLOTS = 8
/** Slots that are already taken: day, first slot, length. */
const BUSY = [
  [0, 1, 2],
  [1, 4, 3],
  [2, 0, 1],
  [2, 5, 2],
  [3, 2, 3],
  [4, 6, 2],
  [5, 1, 1],
  [5, 3, 3],
  [6, 0, 2],
] as const

interface Placed {
  day: number
  slot: number
  length: number
}

const { t, tm, rt } = useI18n()
const days = computed(() => (tm('story.week.days') as string[]).map((day) => rt(day)))
const length = ref(2)
const mine = ref<Placed[]>([])
const clash = ref<Placed | null>(null)
const last = ref<Placed | null>(null)
const over = ref<{ day: number; slot: number } | null>(null)
/** The one cell that Tab reaches; the arrows move it. */
const focus = ref({ day: 0, slot: 0 })
const root = ref<HTMLElement | null>(null)

const taken = (day: number, slot: number) => BUSY.some(([d, from, size]) => d === day && slot >= from && slot < from + size)
const yours = (day: number, slot: number) =>
  mine.value.some((item) => item.day === day && slot >= item.slot && slot < item.slot + item.length)
const span = (item: { day: number; slot: number }) =>
  Array.from({ length: length.value }, (_, i) => item.slot + i)
const fits = (item: { day: number; slot: number }) =>
  item.slot + length.value <= SLOTS && span(item).every((slot) => !taken(item.day, slot) && !yours(item.day, slot))

function place(day: number, slot: number) {
  // Long activities near the end of a day slide up to fit.
  const item = { day, slot: Math.min(slot, SLOTS - length.value), length: length.value }
  last.value = clash.value = null
  if (fits(item)) {
    mine.value.push(item)
    last.value = item
  } else {
    clash.value = item
  }
}

function clear() {
  mine.value = []
  last.value = clash.value = null
}

function move(event: KeyboardEvent) {
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
  if (!step) return
  event.preventDefault()
  focus.value = {
    day: (focus.value.day + step[0]! + DAYS) % DAYS,
    slot: Math.min(Math.max(focus.value.slot + step[1]!, 0), SLOTS - 1),
  }
  root.value?.querySelector<HTMLElement>(`[data-cell="${focus.value.day}-${focus.value.slot}"]`)?.focus()
}

const preview = computed(() => {
  if (!over.value) return null
  const slot = Math.min(over.value.slot, SLOTS - length.value)
  return { day: over.value.day, slot, ok: fits({ day: over.value.day, slot }) }
})
const status = computed(() => {
  if (clash.value) return t('story.week.clash', { day: days.value[clash.value.day] })
  if (last.value) return t('story.week.placed', { day: days.value[last.value.day] })
  return t('story.week.start')
})
const block = (day: number, slot: number, size: number) => ({
  gridColumn: day + 1,
  gridRow: `${slot + 1} / span ${size}`,
})

useScene(root, (el) => {
  gsap.from('.block--busy', {
    scale: 0,
    duration: 0.7,
    stagger: 0.06,
    ease: 'back.out(1.7)',
    clearProps: 'transform',
    scrollTrigger: { trigger: el, start: 'top 70%', once: true },
  })
})
</script>

<template>
  <div ref="root" class="week">
    <div class="week__bar">
      <div class="week__lengths" role="group" :aria-label="t('story.week.length')">
        <button
          v-for="n in 3"
          :key="n"
          type="button"
          class="button"
          :class="{ 'button--on': length === n }"
          :aria-pressed="length === n"
          @click="length = n"
        >
          {{ t('story.week.slots', { n }, n) }}
        </button>
      </div>
      <p class="week__status" :class="{ 'week__status--clash': clash }" role="status">{{ status }}</p>
      <button type="button" class="button" :disabled="!mine.length" @click="clear">{{ t('story.week.clear') }}</button>
    </div>

    <div class="week__days" aria-hidden="true">
      <span v-for="day in days" :key="day">{{ day }}</span>
    </div>
    <div class="week__grid" role="group" :aria-label="t('story.week.grid')" @keydown="move" @pointerleave="over = null">
      <template v-for="day in DAYS" :key="day">
        <button
          v-for="slot in SLOTS"
          :key="slot"
          type="button"
          class="slot"
          :style="block(day - 1, slot - 1, 1)"
          :data-cell="`${day - 1}-${slot - 1}`"
          :tabindex="focus.day === day - 1 && focus.slot === slot - 1 ? 0 : -1"
          :aria-label="`${days[day - 1]} ${slot}, ${t(`story.week.${taken(day - 1, slot - 1) ? 'taken' : yours(day - 1, slot - 1) ? 'yours' : 'free'}`)}`"
          @click="place(day - 1, slot - 1)"
          @focus="focus = { day: day - 1, slot: slot - 1 }"
          @pointerenter="over = { day: day - 1, slot: slot - 1 }"
        ></button>
      </template>
      <span v-for="[day, slot, size] in BUSY" :key="`${day}-${slot}`" class="block block--busy" :style="block(day, slot, size)"></span>
      <span v-for="item in mine" :key="`${item.day}-${item.slot}`" class="block block--mine" :style="block(item.day, item.slot, item.length)">
        <b aria-hidden="true">✓</b>
      </span>
      <span
        v-if="preview"
        class="block block--preview"
        :class="{ 'block--bad': !preview.ok }"
        :style="block(preview.day, preview.slot, length)"
      ></span>
      <span v-if="clash" :key="`${clash.day}-${clash.slot}`" class="block block--clash" :style="block(clash.day, clash.slot, clash.length)">
        <b aria-hidden="true">✕</b>
      </span>
    </div>
  </div>
</template>

<style scoped>
.week__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4) var(--space-5);
  margin-bottom: var(--space-5);
}

.week__lengths {
  display: flex;
  gap: var(--space-2);
}

.week__bar .button {
  padding-inline: var(--space-4);
}

.button--on {
  border-color: var(--hue);
  background-color: var(--hue);
  color: var(--bg);
}

.button:disabled {
  opacity: 0.45;
  cursor: default;
}

.week__status {
  flex: 1 1 15rem;
  max-width: none;
  min-height: 1.6em;
  font-size: var(--text-lg);
  font-weight: 600;
}

.week__status--clash {
  color: var(--error);
}

.week__days,
.week__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: clamp(4px, 0.6vw, 9px);
}

.week__days {
  margin-bottom: var(--space-3);
  font-size: clamp(1rem, 0.7rem + 1.1vw, 1.7rem);
  font-weight: 720;
}

.week__days span {
  padding-left: 0.35em;
}

.week__grid {
  grid-template-rows: repeat(8, clamp(44px, 4.6vw, 64px));
}

.slot {
  border: 0;
  border-radius: clamp(7px, 0.9vw, 14px);
  background-color: #11363c;
  cursor: pointer;
}

.block {
  z-index: 1;
  display: grid;
  place-items: center;
  border-radius: clamp(7px, 0.9vw, 14px);
  pointer-events: none;
  font-size: 1.5rem;
}

.block--busy {
  background-color: #3f7a85;
}

.block--mine {
  background-color: var(--hue);
  color: var(--bg);
  animation: land 460ms var(--ease-spring);
}

.block--preview {
  border: 3px solid var(--hue);
}

.block--bad {
  border-color: var(--error);
  border-style: dashed;
}

.block--clash {
  z-index: 2;
  background-color: var(--error);
  color: var(--bg);
  animation: shake 420ms ease;
}

.slot:focus-visible {
  z-index: 3;
}

@keyframes land {
  from {
    transform: scale(0.6) rotate(-6deg);
  }
}

@keyframes shake {
  25% {
    transform: translateX(-9px);
  }
  55% {
    transform: translateX(7px);
  }
  80% {
    transform: translateX(-4px);
  }
}
</style>
