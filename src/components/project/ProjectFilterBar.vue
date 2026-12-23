<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { motion } from 'motion-v'
import { projects, usedCategories, usedStatuses, usedTechnologies } from '@/data/projects'
import type { ProjectCategory, ProjectStatus } from '@/types/content'
import type { ProjectFilterState } from '@/composables/useProjectFilters'

defineProps<{ filters: ProjectFilterState; isFiltered: boolean; resultCount: number }>()
const emit = defineEmits<{
  (event: 'update', patch: Partial<ProjectFilterState>): void
  (event: 'clear'): void
}>()

const { t } = useI18n()
const statuses = usedStatuses()
const technologies = usedTechnologies()

const tabs = computed(() =>
  (['all', ...usedCategories()] as (ProjectCategory | 'all')[]).map((category) => ({
    category,
    label: t(`category.${category}`),
    count:
      category === 'all' ? projects.length : projects.filter((p) => p.categories.includes(category)).length,
  })),
)

function onStatus(event: Event) {
  emit('update', { status: (event.target as HTMLSelectElement).value as ProjectStatus | 'all' })
}

function onTech(event: Event) {
  emit('update', { tech: (event.target as HTMLSelectElement).value })
}
</script>

<template>
  <div class="filters" role="group" :aria-label="t('projectsPage.filterLabel')">
    <div class="filters__tabs" role="group" :aria-label="t('projects.filterCategory')">
      <button
        v-for="tab in tabs"
        :key="tab.category"
        type="button"
        class="tab"
        :class="{ 'tab--active': filters.category === tab.category }"
        :aria-pressed="filters.category === tab.category"
        @click="emit('update', { category: tab.category })"
      >
        <motion.span
          v-if="filters.category === tab.category"
          class="tab__pill"
          layout-id="category-pill"
          :transition="{ type: 'spring', stiffness: 420, damping: 36 }"
          aria-hidden="true"
        />
        <span class="tab__label">{{ tab.label }}</span>
        <span class="tab__count" aria-hidden="true">{{ tab.count }}</span>
      </button>
    </div>

    <div class="filters__more">
      <select
        class="pick"
        :class="{ 'pick--set': filters.status !== 'all' }"
        :value="filters.status"
        :aria-label="t('projects.filterStatus')"
        @change="onStatus"
      >
        <option value="all">{{ t('projects.anyStatus') }}</option>
        <option v-for="status in statuses" :key="status" :value="status">{{ t(`status.${status}`) }}</option>
      </select>
      <select
        class="pick"
        :class="{ 'pick--set': filters.tech !== 'all' }"
        :value="filters.tech"
        :aria-label="t('projects.filterTech')"
        @change="onTech"
      >
        <option value="all">{{ t('projects.anyTech') }}</option>
        <option v-for="tech in technologies" :key="tech" :value="tech">{{ tech }}</option>
      </select>
      <button v-if="isFiltered" type="button" class="clear" @click="emit('clear')">
        {{ t('projects.clearFilters') }}
      </button>
    </div>

    <p class="visually-hidden" role="status" aria-live="polite">
      {{ t('projects.resultCount', resultCount) }}
    </p>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-5);
}

.filters__tabs {
  display: flex;
  gap: 2px;
}

.tab {
  position: relative;
  display: inline-flex;
  flex: none;
  gap: 5px;
  align-items: center;
  min-height: 44px;
  padding-inline: 13px;
  border: 0;
  border-radius: var(--radius-pill);
  background: none;
  cursor: pointer;
  font-weight: 650;
  color: var(--text-soft);
  transition: color var(--transition);
}

.tab:hover {
  color: var(--text);
}

.tab--active,
.tab--active:hover {
  color: #04171a;
}

.tab__pill {
  position: absolute;
  inset: 2px 0;
  border-radius: var(--radius-pill);
  background-color: var(--text);
}

.tab__label,
.tab__count {
  position: relative;
}

.tab__count {
  font-size: var(--text-sm);
  font-weight: 500;
  opacity: 0.75;
}

.filters__more {
  display: flex;
  gap: var(--space-2);
}

.pick {
  width: 10.3rem;
  min-height: 44px;
  padding: 0 30px 0 14px;
  border: 0;
  border-radius: var(--radius-pill);
  background: var(--surface-elevated)
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%2351e3d1' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m1 1 5 5 5-5'/%3E%3C/svg%3E")
    right 13px center / 12px 8px no-repeat;
  appearance: none;
  cursor: pointer;
  font-size: 0.94rem;
  font-weight: 600;
  text-overflow: ellipsis;
}

.pick:hover {
  background-color: var(--surface-soft);
}

.pick--set {
  color: var(--cyan-bright);
  box-shadow: inset 0 0 0 2px var(--cyan);
}

.clear {
  min-height: 44px;
  padding-inline: var(--space-2);
  border: 0;
  background: none;
  cursor: pointer;
  font-size: 0.94rem;
  font-weight: 650;
  color: var(--cyan);
  text-decoration: underline;
  text-underline-offset: 0.25em;
}

@media (min-width: 1240px) and (max-width: 1480px) {
  .tab {
    padding-inline: 9px;
    font-size: 0.94rem;
  }

  .pick {
    width: 9rem;
  }
}

@media (max-width: 1239px) {
  .filters {
    display: grid;
    justify-content: stretch;
  }

  .filters__tabs {
    margin-inline: calc(-1 * var(--space-4));
    padding-inline: var(--space-4);
    overflow-x: auto;
    scrollbar-width: none;
    /* The last tab fades out, so it is clear that the row goes on. */
    mask-image: linear-gradient(90deg, #000 calc(100% - 48px), transparent);
  }

  .tab:last-child {
    margin-right: 40px;
  }
}

@media (max-width: 519px) {
  .filters__more {
    flex-wrap: wrap;
  }

  .pick {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
  }

  .clear {
    flex-basis: 100%;
  }
}
</style>
