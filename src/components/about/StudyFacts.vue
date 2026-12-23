<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { profile } from '@/data/profile'

/** Education: the programme, where, and from when to when. */
const { t } = useI18n()
const { text } = useLocale()
</script>

<template>
  <section class="study">
    <h2>{{ t('about.educationTitle') }}</h2>
    <dl class="study__facts">
      <div class="study__programme">
        <dt>{{ t('about.programme') }}</dt>
        <dd>{{ text(profile.programme) }}</dd>
      </div>
      <div>
        <dt>{{ t('about.school') }}</dt>
        <dd>{{ profile.school }}</dd>
      </div>
      <div>
        <dt>{{ t('about.started') }}</dt>
        <dd>{{ profile.studyStart }}</dd>
      </div>
      <div>
        <dt>{{ t('about.graduation') }}</dt>
        <dd>{{ text(profile.expectedGraduation) }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.study {
  display: grid;
  gap: var(--space-6) var(--space-7);
}

.study h2 {
  font-size: var(--text-4xl);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

.study__facts {
  display: grid;
  gap: var(--space-5) var(--space-6);
}

.study__facts dt {
  font-size: var(--text-sm);
  color: var(--muted);
}

.study__facts dd {
  margin: 0;
  font-size: var(--text-lg);
  font-weight: 650;
  line-height: 1.3;
}

.study__programme dd {
  font-size: clamp(1.4rem, 1.1rem + 1.4vw, 2.1rem);
  font-weight: 760;
  font-stretch: 112%;
  line-height: 1.12;
  letter-spacing: -0.03em;
}

@media (min-width: 620px) {
  .study__facts {
    grid-template-columns: 1fr 1fr 2fr;
  }

  .study__programme {
    grid-column: 1 / -1;
  }
}

@media (min-width: 1000px) {
  .study {
    grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  }
}
</style>
