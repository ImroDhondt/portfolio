<script setup lang="ts">
/**
 * Endless row, after Magic UI's Marquee. It stops while pointed at or
 * focused, and becomes a plain wrapped list with reduced motion.
 */
withDefaults(defineProps<{ duration?: number; reverse?: boolean }>(), { duration: 60, reverse: false })
</script>

<template>
  <div class="marquee" :class="{ 'marquee--reverse': reverse }" :style="{ '--duration': `${duration}s` }">
    <div class="marquee__track"><slot /></div>
    <div class="marquee__track" aria-hidden="true" inert><slot /></div>
  </div>
</template>

<style scoped>
.marquee {
  --gap: var(--space-3);
  display: flex;
  gap: var(--gap);
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
}

.marquee__track {
  display: flex;
  flex: none;
  gap: var(--gap);
  animation: slide var(--duration) linear infinite;
}

.marquee--reverse .marquee__track {
  animation-direction: reverse;
}

.marquee:hover .marquee__track,
.marquee:focus-within .marquee__track {
  animation-play-state: paused;
}

@keyframes slide {
  to {
    transform: translateX(calc(-100% - var(--gap)));
  }
}

@media (prefers-reduced-motion: reduce) {
  .marquee {
    mask-image: none;
  }

  .marquee__track {
    flex: 1;
    flex-wrap: wrap;
  }

  .marquee__track[inert] {
    display: none;
  }
}
</style>
