<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { archiveEntry, type ArchiveVariant } from '@/data/archive'
import { useLocale } from '@/composables/useLocale'
import type { Project } from '@/types/content'
import ArchiveCard from './ArchiveCard.vue'

/**
 * Featured projects. The hand above already shows every card, so only the
 * first three get a picture here; the others follow as a plain list.
 */
const props = defineProps<{ projects: Project[] }>()

const { t } = useI18n()
const { text, routeTo } = useLocale()

const variants: ArchiveVariant[] = ['feature', 'tall', 'tall']
const cards = computed(() => props.projects.slice(0, variants.length))
const others = computed(() => props.projects.slice(variants.length))

/** Tabbing to a card in the phone row brings the whole card into view. */
function showCard(event: FocusEvent) {
  const card = (event.target as HTMLElement).closest('li')
  card?.scrollIntoView({ block: 'nearest', inline: 'start' })
}
</script>

<template>
  <div>
    <ol class="archive swipe-row" @focusin="showCard">
      <li v-for="(project, index) in cards" :key="project.slug">
        <ArchiveCard :project="project" :index="index" :variant="variants[index]!" />
      </li>
    </ol>
    <p class="swipe-hint" aria-hidden="true">{{ t('home.swipeHint') }} →</p>

    <ul class="others">
      <li v-for="project in others" :key="project.slug" class="other">
        <h3 class="other__title">
          <RouterLink :to="routeTo('project', { slug: project.slug })">{{ project.title }}</RouterLink>
        </h3>
        <p class="other__tagline">{{ text(project.tagline) }}</p>
        <p class="other__facts">{{ text(archiveEntry(project.slug).kind) }}, {{ t(`status.${project.status}`).toLowerCase() }}</p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
@media (min-width: 720px) {
  .archive {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-5);
  }

  .archive li:first-child {
    grid-column: 1 / -1;
  }
}

.others {
  margin-top: var(--space-6);
  border-bottom: var(--border-width) solid var(--border);
}

/* The whole row opens the project; only the title is a real link. */
.other {
  position: relative;
  display: grid;
  gap: var(--space-1) var(--space-6);
  padding-block: var(--space-5);
  border-top: var(--border-width) solid var(--border);
}

.other__title a {
  color: var(--text);
  text-decoration: none;
}

.other__title a::after {
  content: '';
  position: absolute;
  inset: 0;
}

.other:hover .other__title a {
  color: var(--cyan-bright);
}

.other__tagline {
  color: var(--text-soft);
}

.other__facts {
  font-size: var(--text-sm);
  color: var(--muted);
}

@media (min-width: 900px) {
  .other {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.5fr) minmax(0, 0.9fr);
    align-items: baseline;
  }

  .other__facts {
    text-align: right;
  }
}
</style>
