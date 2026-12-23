<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useSeo } from '@/composables/useSeo'
import { profile } from '@/data/profile'
import CharacterCard from '@/components/about/CharacterCard.vue'
import JourneyTrail from '@/components/about/JourneyTrail.vue'
import LessonStack from '@/components/about/LessonStack.vue'
import LitText from '@/components/about/LitText.vue'
import ProudScenes from '@/components/about/ProudScenes.vue'
import StudyYears from '@/components/about/StudyYears.vue'
import TeamList from '@/components/about/TeamList.vue'

const { t } = useI18n()
const { text, routeTo } = useLocale()

useSeo({
  title: () => t('meta.about'),
  description: () => t('meta.aboutDescription'),
})

/** The first sentence of the intro is the headline; the rest follows below it. */
const intro = computed(() => {
  const [first = '', ...rest] = text(profile.longIntro)
  const cut = first.indexOf('. ') + 1
  return { headline: first.slice(0, cut), lead: first.slice(cut).trim(), rest }
})
</script>

<template>
  <div class="container about">
    <header class="hero">
      <div class="hero__words">
        <h1>{{ intro.headline }}</h1>
        <p class="hero__lead">{{ intro.lead }}</p>
      </div>
      <CharacterCard />
    </header>

    <div class="focus">
      <LitText v-if="intro.rest[0]" class="focus__main" :text="intro.rest[0]" />
      <p v-for="paragraph in intro.rest.slice(1)" :key="paragraph" class="focus__side">{{ paragraph }}</p>
    </div>

    <JourneyTrail />
    <LessonStack />
    <TeamList />
    <ProudScenes />
    <StudyYears />

    <aside class="ending">
      <p>{{ text(profile.availability) }}</p>
      <div class="ending__links">
        <RouterLink class="button button--primary" :to="routeTo('contact')">{{ t('nav.contact') }}</RouterLink>
        <RouterLink class="button" :to="routeTo('projects')">{{ t('actions.viewProjects') }}</RouterLink>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.about {
  display: grid;
  /* `clip` keeps sticky working, `hidden` would not. */
  overflow-x: clip;
  gap: clamp(5rem, 9vw, 8rem);
  grid-template-columns: minmax(0, 1fr);
  padding-block: var(--space-6) var(--space-9);
}

.hero {
  display: grid;
  gap: var(--space-7);
}

.hero h1 {
  font-size: clamp(2rem, 1.3rem + 2.7vw, 3.75rem);
  font-weight: 820;
  font-stretch: 116%;
  line-height: 1.01;
  letter-spacing: -0.03em;
  text-wrap: pretty;
}

.hero__lead {
  max-width: 36rem;
  margin-top: var(--space-5);
  font-size: clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
  line-height: 1.5;
  color: var(--text-soft);
}

.focus {
  display: grid;
  gap: var(--space-6) var(--space-8);
}

.focus p {
  max-width: none;
}

.focus__main {
  font-size: clamp(1.3rem, 1rem + 1.3vw, 2.1rem);
  font-weight: 620;
  font-stretch: 104%;
  line-height: 1.18;
  letter-spacing: -0.03em;
}

.focus__side {
  font-size: clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
  line-height: 1.5;
}

.ending {
  display: grid;
  gap: var(--space-5);
}

.ending p {
  max-width: 24em;
  font-size: clamp(1.3rem, 1rem + 1.2vw, 1.9rem);
  font-weight: 640;
  font-stretch: 108%;
  line-height: 1.2;
  letter-spacing: -0.028em;
}

.ending__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

@media (min-width: 960px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) 25rem;
    align-items: center;
    gap: var(--space-8);
    min-height: min(46rem, calc(100vh - 6rem));
  }

  .focus__main {
    margin-right: 8%;
  }

  .focus__side {
    max-width: 40rem !important;
    margin-left: 42%;
  }
}
</style>
