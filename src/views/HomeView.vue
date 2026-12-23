<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useSeo } from '@/composables/useSeo'
import { breathe } from '@/three/support'
import { featuredProjects } from '@/data/projects'
import SectionHeading from '@/components/common/SectionHeading.vue'
import HomeHero from '@/components/home/HomeHero.vue'
import ProjectArchive from '@/components/project/ProjectArchive.vue'
import EdgeCaseDrop from '@/components/project/EdgeCaseDrop.vue'
import CapabilityMatrix from '@/components/home/CapabilityMatrix.vue'
import AboutSplit from '@/components/home/AboutSplit.vue'
import ContactEndpoint from '@/components/home/ContactEndpoint.vue'

/**
 * When the site opens here, the top is drawn first and the rest follows a frame
 * later. Not when the browser returns to a spot further down: that needs the
 * whole page at once.
 */
const complete = ref(window.history.state?.scroll != null || window.history.state?.back != null)
onMounted(async () => {
  await breathe()
  complete.value = true
})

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

    <template v-if="complete">
      <section class="container section" aria-labelledby="featured-title">
        <SectionHeading id="featured-title" class="section__title" :title="t('home.featuredTitle')" />
        <div class="section__lede">
          <p class="section__intro">{{ t('home.featuredIntro') }}</p>
          <RouterLink class="section__more" :to="routeTo('projects')">
            {{ t('actions.allProjects') }} →
          </RouterLink>
        </div>
        <ProjectArchive :projects="featuredProjects" />
      </section>

      <section class="container section" aria-labelledby="demo-title">
        <EdgeCaseDrop title-id="demo-title" link />
      </section>

      <section class="container section" aria-labelledby="capabilities-title">
        <SectionHeading id="capabilities-title" :title="t('home.capabilitiesTitle')" />
        <CapabilityMatrix />
      </section>

      <section class="container section" aria-labelledby="about-title">
        <SectionHeading id="about-title" :title="t('home.aboutTitle')" />
        <AboutSplit />
      </section>

      <section class="container section" aria-labelledby="contact-title">
        <SectionHeading id="contact-title" :title="t('home.contactTitle')" />
        <ContactEndpoint />
      </section>
    </template>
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
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: 550;
  font-size: var(--text-sm);
  text-decoration: none;
}
</style>
