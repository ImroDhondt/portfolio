<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { archiveEntry, type ArchiveVariant } from '@/data/archive'
import type { Project } from '@/types/content'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { vReveal } from '@/directives/reveal'
import { vSpotlight } from '@/directives/spotlight'
import BorderBeam from '@/components/magic/BorderBeam.vue'
import ArtScene from '@/components/art/ArtScene.vue'

const props = defineProps<{ project: Project; index: number; variant: ArchiveVariant }>()

const { t } = useI18n()
const { text, routeTo } = useLocale()

const entry = computed(() => archiveEntry(props.project.slug))
const hovered = ref(false)
const tech = computed(() => props.project.primaryTech.slice(0, props.variant === 'compact' ? 3 : 6))
</script>

<template>
  <article
    v-reveal="variant === 'compact' ? index % 3 : 0"
    v-spotlight
    class="entry spotlight"
    :class="`entry--${variant}`"
    :style="{ '--hue': entry.hue }"
    data-art-area
    @pointerenter="hovered = true"
    @pointerleave="hovered = false"
  >
    <div class="entry__art">
      <ArtScene :slug="project.slug" :size="variant === 'feature' ? 'wide' : 'small'" :hovered="hovered" />
    </div>
    <div class="entry__scrim" aria-hidden="true"></div>

    <div class="entry__body">
      <p class="entry__meta">
        <StatusBadge :status="project.status" />
        <span>{{ text(entry.kind) }}</span>
        <span v-if="project.team">{{ t('ownership.team') }} · {{ project.team.label }}</span>
      </p>

      <h3 class="entry__title">
        <RouterLink class="entry__link" :to="routeTo('project', { slug: project.slug })">
          {{ project.title }}
        </RouterLink>
      </h3>

      <p class="entry__summary">
        {{ variant === 'feature' ? text(project.summary) : text(project.tagline) }}
      </p>
      <p v-if="entry.roleLabel" class="entry__role">{{ text(entry.roleLabel) }}</p>
      <p class="entry__tech">{{ tech.join(', ') }}</p>
    </div>

    <BorderBeam v-if="variant === 'feature'" />
  </article>
</template>

<style scoped src="./archive-card.css"></style>
