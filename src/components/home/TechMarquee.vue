<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { projects } from '@/data/projects'
import MarqueeRow from '@/components/magic/MarqueeRow.vue'

/** The main technologies of every project. Each one opens the filtered list. */
const { t } = useI18n()
const { locale } = useLocale()

const all = [...new Set(projects.flatMap((project) => project.primaryTech))]
const half = Math.ceil(all.length / 2)
const rows = [all.slice(0, half), all.slice(half)]
</script>

<template>
  <nav class="techs" :aria-label="t('home.stackLabel')">
    <MarqueeRow v-for="(row, i) in rows" :key="i" :reverse="i === 1" :duration="52 + i * 10">
      <RouterLink
        v-for="tech in row"
        :key="tech"
        class="tech"
        :to="{ name: 'projects', params: { locale }, query: { tech } }"
      >
        {{ tech }}
      </RouterLink>
    </MarqueeRow>
  </nav>
</template>

<style scoped>
.techs {
  display: grid;
  gap: var(--space-3);
}

.tech {
  flex: none;
  padding: var(--space-2) var(--space-5);
  border: var(--border-width) solid var(--border);
  border-radius: var(--radius-pill);
  background-color: var(--surface);
  font-size: var(--text-lg);
  font-weight: 600;
  font-stretch: 108%;
  color: var(--text-soft);
  text-decoration: none;
  white-space: nowrap;
}

.tech:hover {
  border-color: var(--cyan);
  color: var(--text);
}
</style>
