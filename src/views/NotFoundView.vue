<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useSeo } from '@/composables/useSeo'

const { t } = useI18n()
const { routeTo } = useLocale()

useSeo({
  title: () => t('meta.notFound'),
  description: () => t('notFound.body'),
})
</script>

<template>
  <div class="container container--narrow not-found">
    <h1>{{ t('notFound.title') }}</h1>
    <p class="not-found__body">{{ t('notFound.body') }}</p>
    <RouterLink class="not-found__link" :to="routeTo('home')">{{ t('actions.goHome') }} →</RouterLink>
  </div>
</template>

<style scoped>
.not-found {
  display: grid;
  gap: var(--space-4);
  padding-block: var(--space-9);
  justify-items: start;
}

.not-found__body {
  color: var(--muted);
}

.not-found__link {
  font-weight: 550;
  font-size: var(--text-sm);
  text-decoration: none;
}
</style>
