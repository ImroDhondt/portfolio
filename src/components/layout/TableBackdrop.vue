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
  background-image: url("@/assets/felt.png");
}
</style>
