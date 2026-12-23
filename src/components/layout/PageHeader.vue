<script setup lang="ts">
defineProps<{
  title: string
  intro?: string
}>()
</script>

<template>
  <div class="page-header">
    <h1>{{ title }}</h1>
    <p v-if="intro" class="page-header__intro">{{ intro }}</p>
  </div>
</template>

<style scoped>
.page-header {
  display: grid;
  gap: var(--space-4);
  padding-block: var(--space-6);
  margin-bottom: var(--space-5);
}

.page-header h1 {
  font-size: clamp(2.8rem, 1.8rem + 3.4vw, 4.75rem);
  font-weight: 820;
  font-stretch: 125%;
  line-height: 0.9;
  letter-spacing: -0.03em;
}

.page-header__intro {
  max-width: 48ch;
  font-size: var(--text-lg);
  line-height: 1.5;
  color: var(--text-soft);
}
</style>
