<script setup lang="ts">
/** A first computer, still on late at night. */
</script>

<template>
  <svg viewBox="0 0 360 250" aria-hidden="true">
    <defs>
      <linearGradient id="s1-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2b1b5e" />
        <stop offset="1" stop-color="#5c3a9c" />
      </linearGradient>
      <radialGradient id="s1-glow" cx="0.5" cy="0.45" r="0.6">
        <stop offset="0" stop-color="#7dffe6" stop-opacity="0.75" />
        <stop offset="1" stop-color="#7dffe6" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="s1-case" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff6de" />
        <stop offset="1" stop-color="#c9b58c" />
      </linearGradient>
      <linearGradient id="s1-tube" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#1b8a80" />
        <stop offset="1" stop-color="#063237" />
      </linearGradient>
    </defs>
    <path fill="url(#s1-wall)" d="M0 0h360v250H0z" />
    <!-- Window with a moon. -->
    <path fill="#160d3a" d="M24 22h92v96H24z" />
    <path fill="#22185a" d="M24 78c24-18 44 6 92-14v54H24z" />
    <circle cx="86" cy="49" r="15" fill="#ffeab0" />
    <circle cx="80" cy="45" r="13" fill="#160d3a" />
    <path fill="#fff" d="M40 38l1.5 3.5L45 43l-3.5 1.5L40 48l-1.5-3.5L35 43l3.5-1.5zM56 62l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1zM103 80l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
    <path fill="none" stroke="#8f6fd6" stroke-width="6" d="M24 22h92v96H24zM70 22v96M24 70h92" />
    <!-- Shelf. -->
    <path fill="#3a2475" d="M262 70h84v7h-84z" />
    <path fill="#ff8fa3" d="M270 34h11v36h-11z" /><path fill="#ffd27a" d="M283 28h9v42h-9z" /><path fill="#7de8ff" d="M294 38h13v32h-13z" />
    <path fill="#b9f27c" d="m311 36 10-3 11 35-10 3z" />
    <!-- Desk. -->
    <path fill="#8a4b3c" d="M0 196h360v54H0z" /><path fill="#b8694e" d="M0 196h360v11H0z" />
    <path fill="#6d382f" d="M0 226h360v3H0z" opacity=".6" />
    <circle cx="190" cy="112" r="128" fill="url(#s1-glow)" class="glow" />
    <!-- Monitor. -->
    <path fill="#9d8a65" d="M126 190h128l10 12H116z" /><path fill="#c9b58c" d="M156 172h68v20h-68z" />
    <path fill="#a8956c" d="M262 58c14 8 18 20 18 48s-4 44-18 58z" />
    <rect x="110" y="42" width="158" height="132" rx="13" fill="url(#s1-case)" />
    <rect x="122" y="54" width="134" height="100" rx="13" fill="#6e6248" />
    <rect x="126" y="58" width="126" height="92" rx="16" fill="url(#s1-tube)" />
    <path fill="#fff" opacity=".13" d="M134 64h64l-40 80h-14c-6 0-10-4-10-10z" />
    <g fill="none" stroke="#9dffee" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M144 80l12 10-12 10" />
      <path d="M166 82h34M144 118h26M182 118h48" stroke-width="4" opacity=".6" />
    </g>
    <path class="cursor" fill="#9dffee" d="M144 130h12v5h-12z" />
    <circle cx="246" cy="164" r="3" fill="#5ef29a" /><path fill="#a8956c" d="M122 161h36v5h-36z" />
    <!-- Keyboard, mouse, floppy. -->
    <path fill="#a8956c" d="M104 226l12-18h128l12 18v6H104z" /><path fill="#efe2bf" d="M104 225l12-18h128l12 18z" />
    <path stroke="#a8956c" stroke-width="3" stroke-dasharray="8 3" d="M121 212h118M117 217h126M113 222h134" />
    <path fill="#efe2bf" d="M284 214c8-4 18 0 20 7s-6 12-16 11-14-13-4-18z" /><path stroke="#a8956c" stroke-width="1.5" d="M286 213l6 9" />
    <g transform="rotate(-14 56 214)"><path fill="#4f8cff" d="M36 198h40v34H36z" /><path fill="#dfe9ff" d="M44 214h24v18H44z" /><path fill="#1c3b80" d="M46 198h20v11H46z" /><path fill="#dfe9ff" d="M58 200h4v7h-4z" /></g>
  </svg>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .cursor {
    animation: blink 1.1s steps(2, jump-none) infinite;
  }
}

@keyframes blink {
  to {
    opacity: 0;
  }
}
</style>
