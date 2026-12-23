<script setup lang="ts">
import type { SkillGroup } from '@/types/content'
import { suits } from './suits'

/** A suit symbol in the current text colour. `cut` adds a bevel, `sketch` draws only the outline. */
defineProps<{ suit: SkillGroup; cut?: boolean; sketch?: boolean }>()
</script>

<template>
  <svg class="mark" :class="{ 'mark--sketch': sketch }" viewBox="0 0 24 24" aria-hidden="true">
    <g v-if="cut">
      <path v-for="i in 5" :key="i" class="mark__side" :d="suits[suit].mark" :transform="`translate(0 ${i * 0.22})`" />
    </g>
    <path :d="suits[suit].mark" />
    <!-- The right half lies in the shade, like a folded facet. -->
    <path v-if="cut" class="mark__shade" :d="suits[suit].mark" />
  </svg>
</template>

<style scoped>
.mark {
  width: 1em;
  height: 1em;
  overflow: visible;
  fill: currentColor;
  fill-rule: evenodd;
}

.mark__side {
  fill: color-mix(in oklab, currentColor 42%, #04161a);
}

.mark__shade {
  fill: #04161a;
  fill-opacity: 0.2;
  clip-path: inset(-10% -10% -10% 50%);
}

.mark--sketch {
  fill: none;
  stroke: currentColor;
  stroke-width: 0.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
