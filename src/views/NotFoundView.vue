<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import gsap from 'gsap'
import { useLocale } from '@/composables/useLocale'
import { useSeo } from '@/composables/useSeo'
import { projects } from '@/data/projects'
import MiniCard from '@/components/gallery/MiniCard.vue'

/** A hand with one card missing. The gap carries the error, the rest is real. */
const { t } = useI18n()
const { routeTo } = useLocale()
const root = ref<HTMLElement | null>(null)
let context: gsap.Context | undefined

const around = [projects[2], projects[3], undefined, projects[4], projects[1]]

useSeo({
  title: () => t('meta.notFound'),
  description: () => t('contactPage.missing.body'),
})

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  context = gsap.context(() => {
    gsap.from('.hand__card', {
      rotation: 0,
      x: 0,
      y: 160,
      duration: 1,
      ease: 'expo.out',
      stagger: 0.05,
      clearProps: 'transform',
    })
  }, root.value!)
})

onBeforeUnmount(() => context?.revert())
</script>

<template>
  <div ref="root" class="missing">
    <div class="container missing__inner">
      <div class="missing__text">
        <h1>{{ t('contactPage.missing.title') }}</h1>
        <p>{{ t('contactPage.missing.body') }}</p>
        <div class="missing__links">
          <RouterLink class="button button--primary" :to="routeTo('home')">
            {{ t('contactPage.missing.home') }}
          </RouterLink>
          <RouterLink class="button" :to="routeTo('projects')">
            {{ t('contactPage.missing.projects') }}
          </RouterLink>
        </div>
      </div>

      <div class="hand" aria-hidden="true">
        <div v-for="(project, index) in around" :key="index" class="hand__card" :class="{ 'hand__card--gap': !project }" :style="{ '--at': index - 2 }">
          <MiniCard v-if="project" :slug="project.slug" :title="project.title" />
          <div v-else class="hand__gap">404</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.missing {
  overflow-x: clip;
}

.missing__inner {
  display: grid;
  gap: var(--space-7);
  align-items: center;
  min-height: min(760px, 100svh - 64px);
  padding-block: var(--space-6);
}

.missing__text {
  display: grid;
  gap: var(--space-5);
  justify-items: start;
  color: var(--text-soft);
  font-size: var(--text-lg);
}

.missing__text h1 {
  max-width: 11ch;
  font-size: clamp(2.7rem, 1.5rem + 4.6vw, 5rem);
  font-weight: 850;
  font-stretch: 122%;
  line-height: 0.95;
  letter-spacing: -0.042em;
  color: var(--text);
}

.missing__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.hand {
  --size: clamp(88px, 25vw, 172px);
  position: relative;
  height: calc(var(--size) * 1.75);
}

.hand__card {
  position: absolute;
  top: 8%;
  left: calc(50% - var(--size) / 2);
  width: var(--size);
  transform: translateX(calc(var(--at) * 54%)) rotate(calc(var(--at) * 9deg));
  transform-origin: 50% 160%;
}

.hand__card--gap {
  z-index: 1;
}

/* The empty place stands a little higher, so it is what you see first. */
.hand__gap {
  display: grid;
  place-items: center;
  aspect-ratio: 200 / 286;
  border: 2px dashed var(--cyan);
  border-radius: 17px;
  background-color: #04171a;
  font-size: calc(var(--size) * 0.33);
  font-weight: 900;
  font-stretch: 122%;
  letter-spacing: -0.05em;
  color: var(--cyan);
  transform: translateY(-9%);
}

@media (min-width: 960px) {
  .missing__inner {
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  }
}
</style>
