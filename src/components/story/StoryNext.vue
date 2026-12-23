<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { archiveEntry } from '@/data/archive'
import { projects } from '@/data/projects'
import { findStory } from '@/data/story'
import ArtScene from '@/components/art/ArtScene.vue'
import { gsap, part, useProgress, useScene } from './scene'

/** The next card on the table. It opens up as the reader reaches it. */
const props = defineProps<{ slug: string }>()

const { t } = useI18n()
const { text, routeTo } = useLocale()

const project = computed(() => {
  const index = projects.findIndex((item) => item.slug === props.slug)
  return projects[(index + 1) % projects.length]!
})
const story = computed(() => findStory(project.value.slug, project.value.title, project.value.summary))

const root = ref<HTMLElement | null>(null)
const hovered = ref(false)
const progress = useProgress(root, 'top 95%', 'bottom bottom')
const open = computed(() => part(progress.value, 0.1, 0.9))

useScene(root, () => {
  gsap.from('.next__title', {
    y: 60,
    ease: 'none',
    scrollTrigger: { trigger: '.next__card', start: 'top 80%', end: 'bottom bottom', scrub: 0.4 },
  })
})
</script>

<template>
  <section
    ref="root"
    class="next"
    :style="{
      '--hue': archiveEntry(project.slug).hue,
      '--open': open,
      '--word': Math.max(8, ...project.title.split(' ').map((word) => word.length)),
    }"
  >
    <RouterLink
      class="next__card"
      :to="routeTo('project', { slug: project.slug })"
      data-art-area
      @pointerenter="hovered = true"
      @pointerleave="hovered = false"
    >
      <span class="next__art"><ArtScene :slug="project.slug" size="wide" :hovered="hovered" :focus="story.focus" /></span>
      <span class="next__words">
        <span class="next__label">{{ t('story.next') }}</span>
        <span class="next__title">{{ project.title }}</span>
        <span class="next__line">{{ text(project.tagline) }}</span>
      </span>
      <span class="next__arrow" aria-hidden="true">→</span>
    </RouterLink>
  </section>
</template>

<style scoped>
.next {
  padding-inline: clamp(0.5rem, 1.5vw, 1.5rem);
  perspective: 1400px;
}

/* From a tilted card to a scene as wide as the table. */
.next__card {
  --shut: calc(1 - var(--open));
  position: relative;
  display: grid;
  align-items: end;
  max-width: 1560px;
  min-height: min(54svh, 520px);
  margin-inline: auto;
  overflow: hidden;
  border: 8px solid #143a40;
  border-radius: clamp(24px, 3.4vw, 48px);
  box-shadow:
    0 0 0 2px color-mix(in srgb, var(--hue) 70%, transparent) inset,
    0 50px 90px -40px rgb(1 10 12 / 0.9);
  color: var(--text);
  text-decoration: none;
  transform: scale(calc(1 - var(--shut) * 0.1)) rotate(calc(var(--shut) * -1.5deg));
  transform-origin: 50% 20%;
  transition: border-color 260ms ease;
}

.next__card:hover,
.next__card:focus-visible {
  border-color: color-mix(in oklab, var(--hue) 55%, #143a40);
  color: var(--text);
}

.next__art {
  position: absolute;
  inset: 0;
}

.next__art::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to right, rgb(6 24 27 / 0.6), transparent 60%),
    linear-gradient(to top, rgb(6 24 27 / 0.96), rgb(6 24 27 / 0.78) 38%, transparent 80%);
}

.next__words {
  position: relative;
  display: grid;
  gap: var(--space-3);
  padding: clamp(1.25rem, 4vw, 4rem);
}

.next__label {
  color: color-mix(in oklab, var(--hue) 55%, white);
  font-size: var(--text-base);
  font-weight: 600;
}

.next__title {
  max-width: 12em;
  font-size: clamp(2.2rem, min(7.4vw, calc(80vw / (var(--word) * 0.7))), 4.5rem);
  font-weight: 820;
  font-stretch: 122%;
  letter-spacing: -0.03em;
  line-height: 0.94;
  text-wrap: balance;
}

.next__line {
  max-width: 44ch;
  font-size: clamp(1.05rem, 1rem + 0.4vw, 1.35rem);
  color: var(--text-soft);
}

.next__arrow {
  position: absolute;
  right: clamp(1.25rem, 4vw, 4rem);
  top: clamp(1.25rem, 3vw, 3rem);
  display: grid;
  place-items: center;
  width: clamp(3rem, 4vw, 3.75rem);
  aspect-ratio: 1;
  border-radius: 50%;
  background-color: rgb(6 24 27 / 0.72);
  color: var(--text);
  font-size: clamp(1.3rem, 1.8vw, 1.7rem);
  font-weight: 700;
  transition: transform 420ms var(--ease-out);
}

.next__card:hover .next__arrow {
  transform: translateX(6px);
}

@media (max-width: 719px) {
  .next__card {
    min-height: 56svh;
  }
}
</style>
