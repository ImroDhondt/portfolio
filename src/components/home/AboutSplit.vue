<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { vReveal } from '@/directives/reveal'
import { useLocale } from '@/composables/useLocale'
import { profile } from '@/data/profile'

/** About on the home page: a pull quote and a path; the full story is on its own page. */
const { t } = useI18n()
const { text, routeTo } = useLocale()

const paragraphs = computed(() => text(profile.longIntro))

const timeline = computed(() => [
  { mark: '—', label: t('home.timeline.interest') },
  { mark: '—', label: t('home.timeline.secondary') },
  { mark: String(profile.studyStart), label: t('home.timeline.howest') },
  { mark: t('home.timeline.nowMark'), label: text(profile.role), current: true },
  { mark: '2027', label: text(profile.availabilityShort) },
])
</script>

<template>
  <div class="about">
    <blockquote v-reveal class="about__quote">
      <p>{{ paragraphs[0] }}</p>
    </blockquote>

    <div class="about__detail">

      <ol class="path" :aria-label="t('home.timeline.label')">
        <li v-for="step in timeline" :key="step.label" class="path__step" :class="{ 'path__step--current': step.current }">
          <span class="path__mark">{{ step.mark }}</span>
          <span class="path__label">{{ step.label }}</span>
        </li>
      </ol>

      <RouterLink class="about__more" :to="routeTo('about')">{{ t('home.readMoreAbout') }} →</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.about {
  display: grid;
  gap: var(--space-7);
}

@media (min-width: 900px) {
  .about {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: var(--space-8);
  }
}

.about__quote {
  position: relative;
  align-self: start;
}

.about__quote p {
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 1.1rem + 1.7vw, 2.5rem);
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.015em;
  color: var(--text);
}

.about__detail {
  display: grid;
  gap: var(--space-6);
  align-content: start;
}

.path {
  display: grid;
  border-left: var(--border-width) solid var(--border-strong);
}

.path__step {
  position: relative;
  display: grid;
  grid-template-columns: 4.5rem 1fr;
  gap: var(--space-3);
  padding: var(--space-2) 0 var(--space-2) var(--space-4);
  font-size: var(--text-sm);
  color: var(--text-soft);
}

.path__step::before {
  content: '';
  position: absolute;
  left: -4px;
  top: 0.95em;
  width: 7px;
  height: 7px;
  background-color: var(--bg);
  border: var(--border-width) solid var(--border-strong);
  transform: rotate(45deg);
}

.path__step--current::before {
  background-color: var(--cyan);
  border-color: var(--cyan);
}

.path__mark {
  font-weight: 550;
  font-size: var(--text-sm);
  line-height: 1.9;
  color: var(--muted);
}

.path__step--current .path__mark {
  color: var(--cyan);
}

.about__more {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  min-height: 44px;
  font-weight: 550;
  font-size: var(--text-sm);
  text-decoration: none;
}

@media (max-width: 719px) {
  .about {
    gap: var(--space-6);
  }

  .about__quote p {
    font-size: var(--text-lg);
  }

  .path__step {
    grid-template-columns: 3.5rem 1fr;
  }
}
</style>
