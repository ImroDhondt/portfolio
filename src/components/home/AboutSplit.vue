<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { vReveal } from '@/directives/reveal'
import { useLocale } from '@/composables/useLocale'
import { profile } from '@/data/profile'

/** About on the home page: a pull quote and what Imro works on now; the full story is on its own page. */
const { t } = useI18n()
const { text, routeTo } = useLocale()

const paragraphs = computed(() => text(profile.longIntro))

</script>

<template>
  <div class="about">
    <blockquote v-reveal class="about__quote">
      <p>{{ paragraphs[0] }}</p>
    </blockquote>

    <div class="about__detail">
      <dl class="now">
        <div v-for="row in profile.statusRows" :key="row.key" class="now__row">
          <dt>{{ t(`home.statusKey.${row.key}`) }}</dt>
          <dd>{{ text(row.value) }}</dd>
        </div>
      </dl>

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

.now__row {
  display: grid;
  gap: var(--space-1);
  padding-block: var(--space-4);
  border-top: var(--border-width) solid var(--border);
}

.now__row dt {
  font-size: var(--text-sm);
  color: var(--muted);
}

.now__row dd {
  margin: 0;
  font-size: var(--text-lg);
  font-weight: 600;
  line-height: 1.3;
}

.now__row dd::first-letter {
  text-transform: uppercase;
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
}
</style>
