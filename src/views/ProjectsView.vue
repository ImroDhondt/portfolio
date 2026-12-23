<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useSeo } from '@/composables/useSeo'
import { useProjectFilters } from '@/composables/useProjectFilters'
import EmptySlot from '@/components/gallery/EmptySlot.vue'
import ProjectFilterBar from '@/components/project/ProjectFilterBar.vue'
import ProjectGrid from '@/components/project/ProjectGrid.vue'

const { t } = useI18n()
const { filters, results, isFiltered, update, clear } = useProjectFilters()

useSeo({
  title: () => t('meta.projects'),
  description: () => t('meta.projectsDescription'),
})
</script>

<template>
  <div class="projects">
    <div class="projects__head">
      <h1 class="projects__title">{{ t('projects.title') }}</h1>
      <p class="projects__intro">{{ t('projectsPage.intro') }}</p>
      <ProjectFilterBar
        class="projects__filters"
        :filters="filters"
        :is-filtered="isFiltered"
        :result-count="results.length"
        @update="update"
        @clear="clear"
      />
    </div>

    <ProjectGrid v-if="results.length" :projects="results" />
    <EmptySlot v-else class="projects__empty">
      <h2>{{ t('projectsPage.emptyTitle') }}</h2>
      <p>{{ t('projectsPage.emptyBody') }}</p>
      <button type="button" class="button button--primary" @click="clear">
        {{ t('projects.clearFilters') }}
      </button>
    </EmptySlot>
  </div>
</template>

<style scoped>
.projects {
  max-width: 1720px;
  margin-inline: auto;
  padding-inline: var(--space-4);
  /* Cards swing past the edge while they are dealt. */
  overflow-x: clip;
}

.projects__head {
  position: relative;
  z-index: 21;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-4) var(--space-7);
  align-items: end;
  padding-block: var(--space-5) var(--space-6);
}

.projects__title {
  font-size: clamp(2.8rem, 1.8rem + 3.4vw, 4.75rem);
  font-weight: 820;
  font-stretch: 125%;
  line-height: 0.9;
  letter-spacing: -0.03em;
}

.projects__intro {
  justify-self: end;
  max-width: 44ch;
  padding-bottom: 0.3em;
  font-size: var(--text-lg);
  line-height: 1.45;
  color: var(--text-soft);
}

.projects__filters {
  position: relative;
  /* A subject that leans out never covers the controls. */
  z-index: 1;
  grid-column: 1 / -1;
}

.projects__empty {
  margin-bottom: 74px;
}

@media (min-width: 768px) {
  .projects {
    padding-inline: clamp(var(--space-5), 3vw, var(--space-7));
  }
}

/* Low windows: more room for the cards. */
@media (min-width: 960px) and (max-height: 820px) {
  .projects__head {
    row-gap: var(--space-2);
    padding-block: var(--space-3) var(--space-5);
  }

  .projects__title {
    font-size: 3.4rem;
  }

  .projects__intro {
    max-width: 60ch;
    font-size: var(--text-base);
  }
}

@media (max-width: 959px) {
  .projects__head {
    grid-template-columns: minmax(0, 1fr);
    padding-bottom: var(--space-7);
  }

  .projects__intro {
    justify-self: start;
  }
}
</style>
