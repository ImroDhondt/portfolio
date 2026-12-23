<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { prefersStill } from '../scene'

/** A room that answers through the ESP32, or from memory when it is unplugged. */
const { t } = useI18n()
const light = ref(true)
const curtains = ref(false)
const plugged = ref(true)
/** Counts requests, so every one restarts the pulse. */
const sent = ref(0)
const answered = ref(false)
let timer = 0

function send(change: () => void) {
  sent.value++
  answered.value = false
  window.clearTimeout(timer)
  timer = window.setTimeout(
    () => {
      change()
      answered.value = true
    },
    prefersStill() ? 0 : 620,
  )
}

function toggle() {
  plugged.value = !plugged.value
  answered.value = false
}
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <div class="device">
    <svg class="room" :class="{ 'room--dark': !light, 'room--shut': curtains }" viewBox="0 0 640 330" role="img" :aria-label="t('story.device.room')">
      <defs>
        <clipPath id="room-shape"><rect width="640" height="330" rx="30" /></clipPath>
        <radialGradient id="room-glow"><stop stop-color="#ffe6a3" stop-opacity=".95" /><stop offset="1" stop-color="#ffcf6b" stop-opacity="0" /></radialGradient>
      </defs>
      <g clip-path="url(#room-shape)">
        <rect class="room__wall" width="640" height="330" />
        <rect class="room__floor" y="262" width="640" height="68" />
        <!-- Window with the evening outside -->
        <rect x="58" y="44" width="250" height="160" rx="10" fill="#e9dcc0" />
        <rect x="68" y="54" width="230" height="140" rx="4" fill="#15325b" />
        <circle cx="236" cy="94" r="22" fill="#ffe9c2" />
        <path d="M68 194v-34l26-12 24 14 30-28 34 24 28-10 30 20 34-16 24 18v24z" fill="#0a1f3a" />
        <path d="M183 54v140" stroke="#e9dcc0" stroke-width="7" />
        <g class="room__curtain room__curtain--left"><path d="M44 36h144v182c-20 7-28-5-48 0s-28 6-48 0-28 5-48 0z" /><path d="M80 40v176M116 40v176M152 40v176" /></g>
        <g class="room__curtain room__curtain--right"><path d="M178 36h144v182c-20 7-28-5-48 0s-28 6-48 0-28 5-48 0z" /><path d="M214 40v176M250 40v176M286 40v176" /></g>
        <rect x="34" y="28" width="298" height="11" rx="5.5" fill="#6b4a1d" />
        <!-- Bed and lamp -->
        <rect x="372" y="212" width="250" height="60" rx="14" fill="#b56a3a" />
        <rect x="372" y="196" width="250" height="38" rx="17" fill="#f6ead0" />
        <rect x="546" y="172" width="72" height="36" rx="15" fill="#fff8e8" />
        <rect x="612" y="136" width="18" height="150" rx="8" fill="#6b4a1d" />
        <circle class="room__glow" cx="440" cy="118" r="190" fill="url(#room-glow)" />
        <path d="M440 0v78" stroke="#6b4a1d" stroke-width="5" />
        <path class="room__shade" d="M408 118c2-26 14-42 32-42s30 16 32 42z" />
        <rect class="room__night" width="640" height="330" />
      </g>
    </svg>

    <div class="device__controls">
      <button type="button" class="button" :class="{ 'button--on': light }" :aria-pressed="light" @click="send(() => (light = !light))">
        {{ t('story.device.light') }}
      </button>
      <button type="button" class="button" :class="{ 'button--on': curtains }" :aria-pressed="curtains" @click="send(() => (curtains = !curtains))">
        {{ t('story.device.curtains') }}
      </button>
    </div>

    <div class="route" :class="{ 'route--memory': !plugged }">
      <span class="route__stop">{{ t('story.device.app') }}</span>
      <span class="route__wire"><i v-if="sent" :key="sent"></i></span>
      <span class="route__stop">{{ t('story.device.backend') }}</span>
      <span class="route__fork"><i v-if="sent" :key="sent"></i></span>
      <span class="route__ends">
        <span class="route__stop route__stop--esp">ESP32</span>
        <span class="route__stop route__stop--memory">{{ t('story.device.memory') }}</span>
      </span>
    </div>

    <div class="device__foot">
      <button type="button" class="button button--primary" @click="toggle">
        {{ plugged ? t('story.device.unplug') : t('story.device.plug') }}
      </button>
      <p role="status">{{ answered ? t(plugged ? 'story.device.viaDevice' : 'story.device.viaMemory') : '' }}</p>
    </div>
  </div>
</template>

<style scoped>
.device {
  display: grid;
  gap: var(--space-5);
}

.room {
  width: 100%;
  filter: drop-shadow(0 34px 34px rgb(1 10 12 / 0.5));
}

.room__wall {
  fill: #d8a24a;
}

.room__floor {
  fill: #8a5a24;
}

.room__curtain {
  fill: #c8553d;
  stroke: #9a3a29;
  stroke-width: 4;
  transition: transform 800ms var(--ease-out);
}

.room__curtain--left {
  transform-origin: 44px 0;
  transform: scaleX(0.3);
}

.room__curtain--right {
  transform-origin: 322px 0;
  transform: scaleX(0.3);
}

.room--shut .room__curtain {
  transform: none;
}

.room__shade {
  fill: #fff0c4;
}

.room__glow,
.room__night {
  transition: opacity 380ms ease;
  mix-blend-mode: screen;
}

.room__night {
  fill: #05161f;
  mix-blend-mode: normal;
  opacity: 0;
}

.room--dark .room__glow {
  opacity: 0;
}

.room--dark .room__night {
  opacity: 0.68;
}

.device__controls,
.device__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-4);
}

.button--on {
  border-color: var(--hue);
  background-color: var(--hue);
  color: var(--bg);
}

.device__foot p {
  font-weight: 600;
}

.route {
  display: flex;
  align-items: center;
  font-weight: 650;
}

.route__stop {
  padding: var(--space-2) var(--space-4);
  border-radius: 10px;
  background-color: var(--surface-elevated);
}

.route__wire {
  position: relative;
  flex: 1;
  min-width: 20px;
  height: 4px;
  background-color: var(--hue);
}

.route__wire i,
.route__fork i {
  position: absolute;
  top: 50%;
  width: 16px;
  height: 16px;
  margin: -8px;
  border-radius: 50%;
  background-color: var(--text);
  animation: send 300ms linear both;
}

.route__fork {
  position: relative;
  flex: 1;
  min-width: 30px;
  height: 64px;
}

.route__fork i {
  animation: send-up 300ms linear 300ms both;
}

.route--memory .route__fork i {
  animation-name: send-down;
}

/* The live branch is solid; the other one is only an outline. */
.route__fork::before,
.route__fork::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 50%;
  border: 0 solid var(--hue);
  border-left-width: 4px;
}

.route__fork::before {
  top: 0;
  border-top-width: 4px;
  border-radius: 14px 0 0;
}

.route__fork::after {
  bottom: 0;
  border-bottom-width: 4px;
  border-radius: 0 0 0 14px;
}

.route:not(.route--memory) .route__fork::after,
.route--memory .route__fork::before {
  border-color: var(--border-strong);
  border-style: dashed;
}

.route__ends {
  display: grid;
  gap: 14px;
}

.route__ends .route__stop {
  transition: background-color 260ms ease, color 260ms ease, opacity 260ms ease;
}

.route--memory .route__stop--memory,
.route:not(.route--memory) .route__stop--esp {
  background-color: var(--hue);
  color: var(--bg);
}

.route--memory .route__stop--esp {
  text-decoration: line-through;
  color: var(--muted);
}

@keyframes send {
  from { left: 0; }
  to { left: 100%; opacity: 0; }
}

@keyframes send-up {
  0% { left: 0; top: 50%; opacity: 1; }
  40% { left: 0; top: 0; }
  100% { left: 100%; top: 0; opacity: 0; }
}

@keyframes send-down {
  0% { left: 0; top: 50%; opacity: 1; }
  40% { left: 0; top: 100%; }
  100% { left: 100%; top: 100%; opacity: 0; }
}

@media (max-width: 480px) {
  .route {
    font-size: var(--text-sm);
  }

  .route__stop {
    padding-inline: var(--space-3);
  }

  .route__ends {
    max-width: 9rem;
  }
}
</style>
