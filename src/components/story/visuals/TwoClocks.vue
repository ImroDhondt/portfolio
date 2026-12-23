<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { part, useProgress } from '../scene'

/** The browser clock slides onto the server clock until both show one time. */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const progress = useProgress(root, 'top 75%', 'center 46%')
/** Hours that the browser is off. */
const off = computed(() => (1 - progress.value) * 2.3)
const faces = computed(() => [
  { key: 'server', time: 10.15, x: 380 - progress.value * 80, opacity: 1 },
  { key: 'browser', time: 10.15 + off.value, x: 220 + progress.value * 80, opacity: 1 - part(progress.value, 0.82, 1) },
])
const ticks = Array.from({ length: 12 }, (_, i) => i * 30)
</script>

<template>
  <div ref="root" class="clocks" :class="{ 'clocks--same': progress > 0.96 }">
    <svg viewBox="0 0 600 470" role="img" :aria-label="t('story.clocks.label')">
      <g v-for="face in faces" :key="face.key" :class="`face face--${face.key}`" :transform="`translate(${face.x} 215)`" :opacity="face.opacity">
        <circle r="196" />
        <path v-for="turn in ticks" :key="turn" :d="turn % 90 ? 'M0-176v18' : 'M0-176v32'" :transform="`rotate(${turn})`" />
        <path class="hand" d="M0 16V-96" :transform="`rotate(${face.time * 30})`" />
        <path class="hand hand--long" d="M0 22V-146" :transform="`rotate(${face.time * 360})`" />
        <circle class="pin" r="12" />
      </g>
    </svg>
    <p class="clocks__names">
      <span>{{ t('story.clocks.browser') }}</span>
      <span class="clocks__equal" aria-hidden="true">{{ progress > 0.96 ? '=' : '≠' }}</span>
      <span>{{ t('story.clocks.server') }}</span>
    </p>
  </div>
</template>

<style scoped>
.clocks svg {
  width: 100%;
  overflow: visible;
}

.face {
  stroke: #06181b;
  stroke-width: 9;
  stroke-linecap: round;
  fill: none;
}

.face--server > circle:first-child {
  fill: #06181b;
}

.face--server path {
  stroke: var(--hue);
}

.face--browser > circle:first-child {
  fill: rgb(255 248 225 / 0.42);
}

.face .hand {
  stroke-width: 16;
}

.face .hand--long {
  stroke-width: 10;
}

.pin {
  fill: #06181b;
  stroke: none;
}

.face--server .pin {
  fill: var(--hue);
}

.clocks__names {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-5);
  max-width: none;
  font-size: clamp(1.25rem, 1rem + 1vw, 2rem);
  font-weight: 760;
}

.clocks__equal {
  font-size: 1.6em;
  line-height: 1;
}
</style>
