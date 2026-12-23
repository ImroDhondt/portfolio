<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useLocale } from '@/composables/useLocale'
import type { Project } from '@/types/content'
import OwnershipBadge from '@/components/common/OwnershipBadge.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import TechTag from '@/components/common/TechTag.vue'
import CodeBlock from '@/components/common/CodeBlock.vue'
import EvidencePanel from '@/components/project/EvidencePanel.vue'
import { ScrollTrigger } from './scene'

/** Everything there is to know about the project, one click below the story. */
defineProps<{ project: Project; hasLinks: boolean }>()

const { t } = useI18n()
const { text } = useLocale()
const route = useRoute()

const box = ref<HTMLDetailsElement | null>(null)
const summary = ref<HTMLElement | null>(null)
const isOpen = ref(false)
let measured = false

/** Opens the section and brings the reader to it. */
function show() {
  if (!box.value || !summary.value) return
  measured = !box.value.open
  box.value.open = true
  // Measure first: a refresh halfway would cancel the jump.
  ScrollTrigger.refresh()
  summary.value.focus({ preventScroll: true })
  box.value.scrollIntoView()
}

function onToggle() {
  isOpen.value = box.value?.open ?? false
  if (!measured) ScrollTrigger.refresh()
  measured = false
}

onMounted(() => {
  if (route.hash === '#details') box.value!.open = true
})

defineExpose({ show })
</script>

<template>
  <details id="details" ref="box" class="details" @toggle="onToggle">
    <summary ref="summary" class="details__summary">
      <span class="details__heading">
        <span class="details__title" role="heading" aria-level="2">{{ t('story.more') }}</span>
        <span class="details__hint">{{ t('story.moreHint') }}</span>
      </span>
      <span class="details__state">
        {{ isOpen ? t('story.close') : t('story.open') }}
        <span class="details__sign" aria-hidden="true"></span>
      </span>
    </summary>

    <div class="details__body">
      <div class="details__intro">
        <p class="details__description">{{ text(project.description) }}</p>
        <dl class="details__meta">
          <div>
            <dt class="mono-label">{{ t('projects.role') }}</dt>
            <dd>{{ text(project.role) }}</dd>
          </div>
          <div>
            <dt class="mono-label">{{ t('category.label') }}</dt>
            <dd>{{ project.categories.map((c) => t(`category.${c}`)).join(', ') }}</dd>
          </div>
          <div class="details__badges">
            <dt class="visually-hidden">{{ t('status.label') }}</dt>
            <dd><StatusBadge :status="project.status" /></dd>
            <dt class="visually-hidden">{{ t('ownership.label') }}</dt>
            <dd><OwnershipBadge :ownership="project.ownership" :team-label="project.team?.label" /></dd>
          </div>
        </dl>
        <p v-if="!hasLinks" class="details__nolinks">
          {{ project.confidential ? t('projects.confidential') : t('projects.noPublicLinks') }}
        </p>
      </div>

      <section v-if="project.team" class="section">
        <h3 class="section__title">{{ t('ownership.team') }}, {{ project.team.label }}</h3>
        <div class="section__content">
          <p class="mono-label">{{ t('ownership.myRole') }}</p>
          <p class="section__body">{{ text(project.team.myRole) }}</p>
          <p class="mono-label">{{ t('ownership.notMine') }}</p>
          <ul class="bullet-list">
            <li v-for="item in text(project.team.notMine)" :key="item">{{ item }}</li>
          </ul>
        </div>
      </section>

      <section v-for="section in project.sections" :key="section.id" class="section">
        <h3 class="section__title">{{ t(`section.${section.id}`) }}</h3>
        <div class="section__content">
          <p v-if="section.body" class="section__body">{{ text(section.body) }}</p>
          <ul v-if="section.bullets" class="bullet-list">
            <li v-for="item in text(section.bullets)" :key="item">{{ item }}</li>
          </ul>
          <CodeBlock v-if="section.code" :code="section.code" />
        </div>
      </section>

      <section class="section">
        <h3 class="section__title">{{ t('projects.technologies') }}</h3>
        <ul class="details__techs">
          <li v-for="tech in project.technologies" :key="tech"><TechTag :label="tech" /></li>
        </ul>
      </section>

      <EvidencePanel :evidence="project.evidence" />
    </div>
  </details>
</template>

<style scoped>
.details {
  width: 100%;
  max-width: 1440px;
  margin-inline: auto;
  padding-inline: clamp(1rem, 4.4vw, 5rem);
  scroll-margin-top: 80px;
}

.details__summary {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--space-5) var(--space-7);
  padding: clamp(1.5rem, 3.5vw, 3.25rem);
  border: 1px solid var(--border-strong);
  border-radius: clamp(20px, 2.4vw, 32px);
  background-color: color-mix(in srgb, var(--surface) 82%, transparent);
  cursor: pointer;
  list-style: none;
  transition: border-color 220ms ease, background-color 220ms ease;
}

.details__summary::-webkit-details-marker {
  display: none;
}

.details__summary:hover {
  border-color: var(--cyan);
  background-color: var(--surface-elevated);
}

.details__heading {
  display: grid;
  gap: var(--space-3);
}

.details__title {
  font-size: clamp(1.9rem, 1.2rem + 2.6vw, 3.5rem);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

.details__hint {
  max-width: 48ch;
  color: var(--text-soft);
  font-size: var(--text-lg);
}

.details__state {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 48px;
  padding-inline: var(--space-5);
  border-radius: var(--radius-sm);
  background-color: var(--cyan);
  color: var(--bg);
  font-weight: 650;
}

.details__sign {
  position: relative;
  width: 14px;
  height: 14px;
}

.details__sign::before,
.details__sign::after {
  content: '';
  position: absolute;
  inset: 6px 0;
  background-color: currentColor;
  transition: transform 320ms var(--ease-out);
}

.details__sign::after {
  transform: rotate(90deg);
}

.details[open] .details__sign::after {
  transform: rotate(0);
}

.details__body {
  padding-top: clamp(2.5rem, 5vw, 5rem);
}

.details__intro {
  display: grid;
  gap: var(--space-6) var(--space-7);
  padding-bottom: clamp(2.5rem, 5vw, 4.5rem);
}

.details__description {
  max-width: 48ch;
  font-size: clamp(1.15rem, 1rem + 0.7vw, 1.6rem);
  line-height: 1.5;
}

.details__meta {
  display: grid;
  align-content: start;
  gap: var(--space-4);
}

.details__meta dd {
  margin: var(--space-1) 0 0;
}

.details__badges {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.details__nolinks {
  color: var(--muted);
}

.section {
  display: grid;
  gap: var(--space-4) var(--space-7);
  padding-block: clamp(1.75rem, 3.4vw, 3.25rem);
  border-top: var(--border-width) solid var(--border-strong);
}

.section__title {
  font-size: clamp(1.4rem, 1.1rem + 1.1vw, 2.1rem);
  font-weight: 750;
}

.section__content {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
}

.section__body {
  font-size: var(--text-lg);
  color: var(--text-soft);
}

.section .bullet-list > li::before {
  border-color: var(--hue);
}

.details__techs {
  display: flex;
  flex-wrap: wrap;
  align-content: start;
  gap: var(--space-2);
}

@media (min-width: 900px) {
  .details__intro,
  .section {
    grid-template-columns: minmax(0, 0.55fr) minmax(0, 1fr);
  }

  .details__intro {
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
  }

  /* The name of a part stays beside its text while you read. */
  .section__title {
    position: sticky;
    top: 96px;
    align-self: start;
  }
}
</style>
