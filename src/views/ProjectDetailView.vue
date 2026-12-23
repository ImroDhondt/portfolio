<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useSeo } from '@/composables/useSeo'
import { findProject } from '@/data/projects'
import StatusBadge from '@/components/common/StatusBadge.vue'
import OwnershipBadge from '@/components/common/OwnershipBadge.vue'
import TechTag from '@/components/common/TechTag.vue'
import CodeBlock from '@/components/common/CodeBlock.vue'
import ProjectCover from '@/components/project/ProjectCover.vue'
import EdgeCaseDrop from '@/components/project/EdgeCaseDrop.vue'
import EvidencePanel from '@/components/project/EvidencePanel.vue'
import NotFoundView from './NotFoundView.vue'

const props = defineProps<{ slug: string }>()

const { t } = useI18n()
const { text, routeTo } = useLocale()

const project = computed(() => findProject(props.slug))

useSeo({
  title: () => (project.value ? `${project.value.title} — Imro Dhondt` : t('meta.notFound')),
  description: () => (project.value ? text(project.value.summary) : t('site.description')),
})

const links = computed(() => {
  if (!project.value) return []
  const { repository, live, download, site } = project.value.links
  return [
    repository ? { href: repository, label: t('actions.repository') } : null,
    live ? { href: live, label: t('actions.liveSite') } : null,
    site ? { href: site, label: t('actions.liveSite') } : null,
    download ? { href: download, label: t('actions.download') } : null,
  ].filter((link): link is { href: string; label: string } => link !== null)
})
</script>

<template>
  <NotFoundView v-if="!project" />

  <div v-else class="container">
    <RouterLink class="back" :to="routeTo('projects')">← {{ t('actions.backToProjects') }}</RouterLink>

    <header class="head">
      <ProjectCover class="head__cover" :project="project" />
      <div class="head__badges">
        <StatusBadge :status="project.status" />
        <OwnershipBadge :ownership="project.ownership" :team-label="project.team?.label" />
      </div>
      <h1>{{ project.title }}</h1>
      <p class="head__tagline">{{ text(project.tagline) }}</p>
      <p class="head__description">{{ text(project.description) }}</p>

      <dl class="head__meta">
        <div>
          <dt class="mono-label">{{ t('projects.role') }}</dt>
          <dd>{{ text(project.role) }}</dd>
        </div>
        <div>
          <dt class="mono-label">{{ t('category.label') }}</dt>
          <dd>{{ project.categories.map((c) => t(`category.${c}`)).join(' · ') }}</dd>
        </div>
      </dl>

      <div v-if="links.length" class="head__links">
        <a
          v-for="link in links"
          :key="link.href"
          class="head__link"
          :href="link.href"
          rel="noopener noreferrer"
          target="_blank"
        >
          {{ link.label }} ↗
        </a>
      </div>
      <p v-else class="head__nolinks">
        {{ project.confidential ? t('projects.confidential') : t('projects.noPublicLinks') }}
      </p>
    </header>

    <!-- Team projects say up front which parts are not Imro's work. -->
    <section v-if="project.team" class="team">
      <h2 class="team__title">{{ t('ownership.team') }} · {{ project.team.label }}</h2>
      <p class="team__role">
        <span class="mono-label">{{ t('ownership.myRole') }}</span><br />
        {{ text(project.team.myRole) }}
      </p>
      <div class="team__not">
        <p class="mono-label">{{ t('ownership.notMine') }}</p>
        <ul class="bullet-list">
          <li v-for="item in text(project.team.notMine)" :key="item">{{ item }}</li>
        </ul>
      </div>
    </section>

    <section v-if="project.slug === 'edge-case'" class="play" aria-labelledby="play-title">
      <EdgeCaseDrop title-id="play-title" />
    </section>

    <div class="sections">
      <section v-for="section in project.sections" :key="section.id" class="section">
        <h2 class="section__title">{{ t(`section.${section.id}`) }}</h2>
        <div class="section__content">
        <p v-if="section.body" class="section__body">{{ text(section.body) }}</p>
        <ul v-if="section.bullets" class="bullet-list section__bullets">
          <li v-for="item in text(section.bullets)" :key="item">{{ item }}</li>
        </ul>
        <CodeBlock v-if="section.code" :code="section.code" class="section__code" />
        </div>
      </section>

      <section class="section">
        <h2 class="section__title">{{ t('projects.technologies') }}</h2>
        <ul class="techs">
          <li v-for="tech in project.technologies" :key="tech">
            <TechTag :label="tech" />
          </li>
        </ul>
      </section>
    </div>

    <EvidencePanel :evidence="project.evidence" />
  </div>
</template>

<style scoped>
.back {
  display: inline-block;
  margin-top: var(--space-6);
  font-weight: 550;
  font-size: var(--text-sm);
  text-decoration: none;
}

.head {
  display: grid;
  gap: var(--space-4);
  padding-block: var(--space-5) var(--space-6);
}

.head__badges {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.head__tagline {
  font-size: var(--text-lg);
  color: var(--text);
}

.head__description {
  color: var(--muted);
}

.head__meta {
  display: grid;
  gap: var(--space-4);
  padding-top: var(--space-2);
}

@media (min-width: 720px) {
  .head__meta {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.head__meta dd {
  margin: var(--space-1) 0 0;
  font-size: var(--text-sm);
}

.head__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.head__link {
  padding: var(--space-2) var(--space-4);
  border: var(--border-width) solid var(--border-strong);
  border-radius: var(--radius-sm);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  text-decoration: none;
}

.head__nolinks {
  font-size: var(--text-sm);
  color: var(--muted);
}

.team {
  display: grid;
  gap: var(--space-4);
  margin-top: var(--space-6);
  padding: var(--space-5);
  background-color: var(--surface);
  border: var(--border-width) solid color-mix(in srgb, var(--blue) 35%, var(--border));
  border-radius: var(--radius);
}

.team__title {
  font-weight: 550;
  font-size: var(--text-sm);
  color: var(--blue);
}

.team__role,
.team__not {
  font-size: var(--text-sm);
  color: var(--muted);
}

.team__not .bullet-list {
  margin-top: var(--space-3);
}

.sections {
  display: grid;
  gap: var(--space-7);
  margin-top: var(--space-8);
}

.section {
  display: grid;
  gap: var(--space-3);
  padding-top: var(--space-5);
  border-top: var(--border-width) solid var(--border);
}

.section__title {
  font-size: var(--text-xl);
}

.section__body {
  color: var(--text-soft);
}

.section__bullets {
  font-size: var(--text-sm);
  color: var(--muted);
}

.section__code {
  margin-top: var(--space-2);
}

.techs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.head__cover {
  height: 300px;
  aspect-ratio: auto;
  border: var(--border-width) solid var(--border);
  border-radius: var(--radius);
}

.head h1 {
  font-size: var(--text-4xl);
  font-weight: 800;
  line-height: 1;
}

.play {
  margin-top: var(--space-8);
}

.section__content {
  display: grid;
  gap: var(--space-3);
  min-width: 0;
}

@media (min-width: 900px) {
  /* The world stands beside the summary and spans all of its rows. */
  .head {
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.85fr);
    column-gap: var(--space-7);
    align-content: start;
  }

  .head > * {
    grid-column: 1;
  }

  .head > .head__cover {
    grid-column: 2;
    grid-row: 1 / span 7;
    height: 100%;
    min-height: 460px;
  }

  .section {
    grid-template-columns: minmax(0, 0.42fr) minmax(0, 1fr);
    column-gap: var(--space-7);
  }
}
</style>
