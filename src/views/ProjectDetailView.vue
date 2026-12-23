<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useSeo } from '@/composables/useSeo'
import { archiveEntry } from '@/data/archive'
import { findProject } from '@/data/projects'
import { findStory } from '@/data/story'
import EdgeCaseDrop from '@/components/project/EdgeCaseDrop.vue'
import RuntimeSplit from '@/components/story/visuals/RuntimeSplit.vue'
import StoryBeat from '@/components/story/StoryBeat.vue'
import StoryDetails from '@/components/story/StoryDetails.vue'
import StoryNext from '@/components/story/StoryNext.vue'
import StoryOpening from '@/components/story/StoryOpening.vue'
import StoryShots from '@/components/story/StoryShots.vue'
import StoryTeam from '@/components/story/StoryTeam.vue'
import { ScrollTrigger } from '@/components/story/scene'
import NotFoundView from './NotFoundView.vue'

const props = defineProps<{ slug: string }>()

const { t } = useI18n()
const { text } = useLocale()

const project = computed(() => findProject(props.slug))
const story = computed(() => {
  const { slug, title, summary } = project.value!
  return findStory(slug, title, summary)
})
const details = ref<InstanceType<typeof StoryDetails> | null>(null)

useSeo({
  title: () => (project.value ? `${project.value.title} — Imro Dhondt` : t('meta.notFound')),
  description: () => (project.value ? text(project.value.summary) : t('site.description')),
})

const links = computed(() => {
  if (!project.value) return []
  const { repository, live, download, site } = project.value.links
  return [
    live ? { href: live, label: t('actions.liveSite') } : null,
    site ? { href: site, label: t('actions.liveSite') } : null,
    repository ? { href: repository, label: t('actions.repository') } : null,
    download ? { href: download, label: t('actions.download') } : null,
  ].filter((link): link is { href: string; label: string } => link !== null)
})

// The fonts decide how tall the large type is, so measure again after them.
onMounted(() => void document.fonts?.ready.then(() => ScrollTrigger.refresh()))
</script>

<template>
  <NotFoundView v-if="!project" />

  <!-- Keyed, so every scene starts fresh for another project. -->
  <div v-else :key="project.slug" class="story" :style="{ '--hue': archiveEntry(project.slug).hue }">
    <StoryOpening :project="project" :story="story" :links="links" @details="details?.show()" />

    <template v-for="beat in story.beats" :key="beat.id">
      <section v-if="beat.visual === 'drop'" class="story__play" aria-labelledby="play-title">
        <EdgeCaseDrop title-id="play-title" />
      </section>
      <RuntimeSplit v-else-if="beat.visual === 'runtimes'" :beat="beat" />
      <StoryBeat v-else :beat="beat" />
      <StoryShots v-if="story.shots?.length && story.shotsAfter === beat.id" :shots="story.shots" />
    </template>
    <StoryShots v-if="story.shots?.length && !story.shotsAfter" :shots="story.shots" />

    <StoryTeam v-if="story.credits" :credits="story.credits" />
    <StoryDetails ref="details" :project="project" :has-links="links.length > 0" />
    <StoryNext :slug="project.slug" />
  </div>
</template>

<style scoped>
.story {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(5rem, 9.5vw, 9rem);
  /* The opening card tilts past the edges. Clip keeps sticky working. */
  overflow-x: clip;
}

.story__play {
  width: 100%;
  max-width: 1440px;
  margin-inline: auto;
  padding-inline: clamp(1rem, 4.4vw, 5rem);
}

.story__play :deep(h2) {
  font-size: clamp(1.9rem, 1.2rem + 2.6vw, 3.5rem);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

/* Real buttons bring their own grey, unlike links that look the same. */
.story :deep(button.button:not(.button--primary, .button--on)) {
  background-color: var(--surface);
}
</style>
