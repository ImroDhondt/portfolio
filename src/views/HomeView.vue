<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useSeo } from '@/composables/useSeo'
import { featuredProjects } from '@/data/projects'
import SectionHeading from '@/components/common/SectionHeading.vue'
import HomeHero from '@/components/home/HomeHero.vue'
import ProjectArchive from '@/components/project/ProjectArchive.vue'
import TechMarquee from '@/components/home/TechMarquee.vue'
import StatusBoard from '@/components/home/StatusBoard.vue'
import EdgeCaseDrop from '@/components/project/EdgeCaseDrop.vue'
import CapabilityMatrix from '@/components/home/CapabilityMatrix.vue'
import LearningQueue from '@/components/home/LearningQueue.vue'
import AboutSplit from '@/components/home/AboutSplit.vue'
import ContactEndpoint from '@/components/home/ContactEndpoint.vue'

const { t } = useI18n()
const { routeTo } = useLocale()

useSeo({
  title: () => t('site.title'),
  description: () => t('site.description'),
})
</script>

<template>
  <div>
    <HomeHero />

    <section class="container section" aria-labelledby="featured-title">
      <SectionHeading id="featured-title" class="section__title" :title="t('home.featuredTitle')" />
      <div class="section__lede">
        <p class="section__intro">{{ t('home.featuredIntro') }}</p>
        <RouterLink class="section__more" :to="routeTo('projects')">
          {{ t('actions.allProjects') }} →
        </RouterLink>
      </div>
      <ProjectArchive :projects="featuredProjects" />
      <p class="swipe-hint" aria-hidden="true">{{ t('home.swipeHint') }} →</p>
    </section>

    <TechMarquee />

    <section class="container section" aria-labelledby="demo-title">
      <EdgeCaseDrop title-id="demo-title" link />
    </section>

    <section class="container section" aria-labelledby="status-title">
      <SectionHeading id="status-title" :title="t('home.statusTitle')" />
      <StatusBoard />
    </section>

    <section class="container section" aria-labelledby="capabilities-title">
      <SectionHeading id="capabilities-title" :title="t('home.capabilitiesTitle')" />
      <CapabilityMatrix />
      <p class="swipe-hint" aria-hidden="true">{{ t('home.swipeHint') }} →</p>
    </section>

    <section class="container section section--split" aria-labelledby="learning-title">
      <SectionHeading id="learning-title" :title="t('home.learningTitle')" />
      <LearningQueue />
    </section>

    <section class="container section" aria-labelledby="about-title">
      <SectionHeading id="about-title" :title="t('home.aboutTitle')" />
      <AboutSplit />
    </section>

    <section class="container section" aria-labelledby="contact-title">
      <SectionHeading id="contact-title" :title="t('home.contactTitle')" />
      <ContactEndpoint />
    </section>
  </div>
</template>

<style scoped>
.section {
  padding-block: var(--space-7);
}

@media (min-width: 720px) {
  .section {
    padding-block: var(--space-8);
  }
}

@media (min-width: 900px) {
  .section {
    padding-block: var(--space-9) var(--space-8);
  }
}

.section__lede {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--space-4) var(--space-6);
  margin-top: calc(-1 * var(--space-3));
  margin-bottom: var(--space-5);
}

.section__intro {
  max-width: 60ch;
  color: var(--text-soft);
}

.section__more {
  font-weight: 550;
  font-size: var(--text-sm);
  text-decoration: none;
}

/* Heading column on the left, content on the right. */
@media (min-width: 900px) {
  .section--split {
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    gap: var(--space-8);
    align-items: start;
  }

  .section--split > :first-child {
    position: sticky;
    top: calc(64px + var(--space-6));
  }
}
</style>
