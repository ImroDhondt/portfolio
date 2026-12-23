<script setup lang="ts">
import { ref } from 'vue'
import { useProgress } from '../scene'

/** The outline of a card that still has to be written. */
const root = ref<HTMLElement | null>(null)
const progress = useProgress(root, 'top 80%', 'center 48%')
</script>

<template>
  <div ref="root" class="blank" aria-hidden="true">
    <svg viewBox="-20 -20 540 720" :style="{ '--p': progress }">
      <rect class="blank__edge" width="500" height="680" rx="44" pathLength="1" />
      <g class="blank__inside">
        <rect x="44" y="44" width="412" height="300" rx="22" />
        <path d="M250 134v120M190 194h120" />
        <path d="M44 412h290M44 474h412M44 528h412M44 582h230" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.blank {
  display: grid;
  place-items: center;
}

.blank svg {
  width: min(78%, 380px);
  overflow: visible;
  fill: none;
  stroke: var(--border-strong);
  stroke-width: 5;
  stroke-linecap: round;
  transform: rotate(3deg);
}

.blank__edge {
  stroke-dasharray: 1;
  stroke-dashoffset: calc(1 - var(--p));
}

.blank__inside {
  stroke-width: 4;
  stroke-dasharray: 5 17;
}
</style>
