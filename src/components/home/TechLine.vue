<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { projects } from '@/data/projects'

/** The two leading technologies of every project. Each opens the filtered list. */
const { t } = useI18n()
const { locale } = useLocale()

const techs = [...new Set(projects.flatMap((project) => project.primaryTech.slice(0, 2)))]
</script>

<template>
  <nav :aria-label="t('home.stackLabel')">
    <ul class="techs">
      <li v-for="tech in techs" :key="tech">
        <RouterLink :to="{ name: 'projects', params: { locale }, query: { tech } }">{{ tech }}</RouterLink>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.techs {
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--space-5);
}

.techs a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: 550;
  color: var(--text-soft);
  text-decoration: none;
}

.techs a:hover {
  color: var(--cyan-bright);
  text-decoration: underline;
}
</style>
