<script setup lang="ts">
import { vReveal } from '@/directives/reveal'

defineProps<{ title: string; level?: 2 | 3; id?: string }>()
</script>

<template>
  <component :is="`h${level ?? 2}`" :id="id" v-reveal class="heading">{{ title }}</component>
</template>

<style scoped>
.heading {
  margin-bottom: var(--space-6);
  font-size: var(--text-2xl);
}
</style>
