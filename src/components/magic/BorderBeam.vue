<script setup lang="ts">
/** A light that travels along the border of its parent. After Magic UI. */
withDefaults(defineProps<{ duration?: number; delay?: number; color?: string }>(), {
  duration: 9,
  delay: 0,
  color: 'var(--cyan-bright)',
})
</script>

<template>
  <span
    class="beam"
    aria-hidden="true"
    :style="{ '--duration': `${duration}s`, '--delay': `${-delay}s`, '--beam': color }"
  ></span>
</template>

<style scoped>
.beam {
  position: absolute;
  inset: 0;
  border: 1.5px solid transparent;
  border-radius: inherit;
  pointer-events: none;
  mask:
    linear-gradient(transparent, transparent) padding-box,
    linear-gradient(#000, #000) border-box;
  mask-composite: intersect;
}

.beam::after {
  content: '';
  position: absolute;
  width: 220px;
  aspect-ratio: 1;
  background: linear-gradient(to left, var(--beam), transparent);
  offset-path: rect(0 auto auto 0 round 16px);
  offset-anchor: 90% 50%;
  animation: travel var(--duration) linear var(--delay) infinite;
}

@media (prefers-reduced-motion: reduce) {
  .beam {
    display: none;
  }
}

@keyframes travel {
  to {
    offset-distance: 100%;
  }
}
</style>
