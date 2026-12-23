<script setup lang="ts">
import type { SkillLevel } from '@/types/content'

/** The four levels as a shape, so a level never depends on colour alone. */
defineProps<{ level: SkillLevel }>()
</script>

<template>
  <svg class="gem" viewBox="0 0 16 16" aria-hidden="true">
    <path
      d="M8 1.5 14.5 8 8 14.5 1.5 8z"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      :stroke-dasharray="level === 'learning' ? '2.4 2' : undefined"
    />
    <path v-if="level === 'primary'" d="M8 1.5 14.5 8 8 14.5 1.5 8z" fill="currentColor" />
    <path v-else-if="level === 'used-in-projects'" d="M1.5 8h13L8 14.5z" fill="currentColor" />
  </svg>
</template>

<style scoped>
.gem {
  flex: none;
  width: 1em;
  height: 1em;
}
</style>
