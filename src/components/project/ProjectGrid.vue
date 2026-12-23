<script setup lang="ts">
import { AnimatePresence, motion } from 'motion-v'
import type { Project } from '@/types/content'
import ProjectCard from './ProjectCard.vue'

defineProps<{ projects: Project[] }>()
</script>

<template>
  <ul class="grid">
    <!-- Filtering slides the remaining cards into place instead of jumping. -->
    <AnimatePresence mode="popLayout" :initial="false">
      <motion.li
        v-for="project in projects"
        :key="project.slug"
        layout="position"
        :initial="{ opacity: 0, scale: 0.92 }"
        :animate="{ opacity: 1, scale: 1 }"
        :exit="{ opacity: 0, scale: 0.92 }"
        :transition="{ type: 'spring', stiffness: 320, damping: 32 }"
      >
        <ProjectCard :project="project" />
      </motion.li>
    </AnimatePresence>
  </ul>
</template>

<style scoped>
.grid {
  display: grid;
  gap: var(--space-3);
  grid-template-columns: 1fr;
}

.grid > li {
  display: flex;
}

.grid > li > * {
  width: 100%;
}

@media (min-width: 720px) {
  .grid {
    gap: var(--space-5);
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1080px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
