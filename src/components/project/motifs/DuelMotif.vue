<!-- Keepers of Conflict: two rows of cards with a shield between them. -->
<template>
  <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet">
    <g v-for="i in 4" :key="i">
      <rect class="m-node" :x="14 + (i - 1) * 46" y="12" width="34" height="46" rx="5" />
      <rect class="m-node m-node--active" :x="14 + (i - 1) * 46" y="142" width="34" height="46" rx="5" />
    </g>
    <path class="m-line" d="M60 130L136 72M140 130L64 72" />
    <path class="m-node m-node--active" d="M100 70c10 7 20 7 26 7 1 26-9 42-26 53-17-11-27-27-26-53 6 0 16 0 26-7z" />
    <path class="m-fill" d="M100 88l9 12-9 12-9-12z" />
  </svg>
</template>
