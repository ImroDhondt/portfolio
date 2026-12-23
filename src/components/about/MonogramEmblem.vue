<script setup lang="ts">
/** The letters I and D, cut like a gem: every edge folds towards a ridge. */
</script>

<template>
  <svg class="emblem" viewBox="0 0 206 214" aria-hidden="true">
    <defs>
      <linearGradient id="id-lit" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset="0.35" stop-color="#a8fff2" />
        <stop offset="0.62" stop-color="#2fb9ab" />
        <stop offset="1" stop-color="#0c5a5d" />
      </linearGradient>
      <linearGradient id="id-dim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#1c8f88" />
        <stop offset="0.45" stop-color="#45d6c6" />
        <stop offset="1" stop-color="#dcfffa" />
      </linearGradient>
      <linearGradient id="id-side" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d5c5f" />
        <stop offset="1" stop-color="#04262b" />
      </linearGradient>
    </defs>
    <!-- The thickness of the metal. -->
    <g fill="url(#id-side)">
      <path
        v-for="i in 11"
        :key="i"
        :transform="`translate(${i * 0.55} ${i * 1.35})`"
        fill-rule="evenodd"
        d="M10 20h42v160H10zM64 20h56c52 0 76 36 76 80s-24 80-76 80H64zM106 62v76h12c22 0 36-16 36-38s-14-38-36-38z"
      />
    </g>
    <path fill="#7ff0e2" d="M10 20 31 41v118L10 180z" />
    <path fill="#13777a" d="M52 20 31 41v118l21 21z" />
    <path fill="#effffc" d="M10 20h42L31 41z" />
    <path fill="#0b5054" d="M10 180h42l-21-21z" />
    <path
      fill="url(#id-lit)"
      fill-rule="evenodd"
      d="M64 20h56c52 0 76 36 76 80s-24 80-76 80H64zM85 41v118h34c37 0 56-26 56-59s-19-59-56-59z"
    />
    <path
      fill="url(#id-dim)"
      fill-rule="evenodd"
      d="M85 41h34c37 0 56 26 56 59s-19 59-56 59H85zM106 62v76h12c22 0 36-16 36-38s-14-38-36-38z"
    />
    <path
      class="emblem__ridge"
      d="M31 41v118M10 20l21 21 21-21M10 180l21-21 21 21M64 20l21 21M64 180l21-21M85 41l21 21M85 159l21-21M85 41v118h34c37 0 56-26 56-59s-19-59-56-59z"
    />
  </svg>
</template>

<style scoped>
.emblem {
  overflow: visible;
}

.emblem__ridge {
  fill: none;
  stroke: #f4fffd;
  stroke-width: 1.2;
  stroke-linejoin: round;
  opacity: 0.75;
}
</style>
