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
  gap: var(--space-3);
  padding-block: var(--space-8) var(--space-6);
  margin-bottom: var(--space-7);
}

.page-header__intro {
  color: var(--text-soft);
  font-size: var(--text-lg);
}
.page-header h1 {
  font-size: var(--text-4xl);
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1;
}
</style>
