<script setup lang="ts">
import { computed } from 'vue'
import { archiveEntry } from '@/data/archive'
import type { Project } from '@/types/content'
import ProjectMotif from './ProjectMotif.vue'
import WorldView from './WorldView.vue'

const props = defineProps<{ project: Project; portrait?: boolean; hovered?: boolean }>()

/**
 * Cover art for cards and detail pages.
 *
 * No real screenshots exist yet, and a mocked-up interface would be a
 * fabricated screenshot. Instead each project gets its own small 3D world,
 * with a flat drawing of the same idea as fallback.
 */
const entry = computed(() => archiveEntry(props.project.slug))
</script>

<template>
  <div class="cover" :style="{ '--hue': entry.hue }" aria-hidden="true">
    <WorldView :slug="project.slug" :hovered="hovered">
      <ProjectMotif :kind="entry.motif" :hue="entry.hue" :portrait="portrait" />
    </WorldView>
  </div>
</template>

<style scoped>
.cover {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background-color: var(--bg-elevated);
  border-bottom: var(--border-width) solid var(--border);
}

</style>
