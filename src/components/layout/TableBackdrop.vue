<script setup lang="ts">
/** The card table: petrol felt with a pool of light. Decorative and static. */
</script>

<template>
  <div class="backdrop" aria-hidden="true"></div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(ellipse 75% 65% at 50% 42%, #0f4348, transparent 72%),
    var(--bg);
}

/* The weave of the felt. */
.backdrop::after {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0.13;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.6 0 0 0 -.4'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E");
}
</style>
