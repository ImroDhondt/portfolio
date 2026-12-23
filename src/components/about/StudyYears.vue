<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocale } from '@/composables/useLocale'
import { profile } from '@/data/profile'
import { prefersStill } from '@/three/support'

gsap.registerPlugin(ScrollTrigger)

/** Education: the three academic years as cards, between start and finish. */
const { t } = useI18n()
const { text } = useLocale()
const root = ref<HTMLElement | null>(null)
let media: gsap.Context | undefined

// He started in 2024 and is in his third year now (see `profile.role`).
const years = [0, 1, 2].map((i) => `${profile.studyStart + i}–${profile.studyStart + i + 1}`)

onMounted(() => {
  if (prefersStill()) return
  media = gsap.context(() => {
    gsap.from('.year', {
      rotationY: -88,
      x: 60,
      duration: 0.9,
      stagger: 0.16,
      ease: 'power3.out',
      transformPerspective: 1000,
      clearProps: 'transform',
      scrollTrigger: { trigger: '.years', start: 'top 82%', once: true },
    })
  }, root.value!)
})

onBeforeUnmount(() => media?.revert())
</script>

<template>
  <section ref="root" class="study">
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
        <dt>{{ t('about.location') }}</dt>
        <dd>{{ text(profile.location) }}</dd>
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
    <ol class="years" :aria-label="t('aboutPage.studyYears')">
      <li v-for="(year, i) in years" :key="year" class="year" :class="{ 'year--now': i === 2 }">
        <span class="year__label">{{ t('aboutPage.academicYear') }}</span>
        <span class="year__pips" aria-hidden="true"><i v-for="pip in i + 1" :key="pip"></i></span>
        <strong>{{ year }}</strong>
        <span v-if="i === 2" class="year__now">{{ t('home.timeline.nowMark') }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.study {
  display: grid;
  gap: var(--space-6) var(--space-7);
}

.study h2 {
  font-size: var(--text-4xl);
  font-weight: 810;
  font-stretch: 118%;
  letter-spacing: -0.04em;
  line-height: 1.02;
}

.study__facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-5);
  align-content: start;
}

.study__programme {
  grid-column: 1 / -1;
}

.study__facts dt {
  font-size: var(--text-sm);
  color: var(--muted);
}

.study__facts dd {
  margin: 0;
  font-size: var(--text-lg);
  font-weight: 680;
  line-height: 1.3;
}

.study__programme dd {
  font-size: clamp(1.4rem, 1.1rem + 1.4vw, 2.1rem);
  font-weight: 760;
  font-stretch: 112%;
  line-height: 1.12;
  letter-spacing: -0.03em;
}

.years {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.year {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  aspect-ratio: 5 / 7;
  padding: 12px 10px;
  border-radius: 14px;
  background:
    repeating-linear-gradient(45deg, #5fd8cb1c 0 1.5px, transparent 1.5px 9px),
    repeating-linear-gradient(-45deg, #5fd8cb1c 0 1.5px, transparent 1.5px 9px),
    linear-gradient(168deg, #2b6068, #12383f 40%, #0d2d33);
  box-shadow:
    inset 0 1px 0 rgb(214 255 248 / 0.4),
    inset 0 0 0 1px rgb(150 220 215 / 0.18),
    0 20px 36px -16px rgb(0 0 0 / 0.8);
}

.year__label {
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.2;
  color: var(--text-soft);
}

.year__pips {
  display: flex;
  justify-content: center;
  gap: 5%;
}

.year__pips i {
  width: 24%;
  aspect-ratio: 3 / 4;
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
  background: conic-gradient(#2cb4a8 0 25%, #0f6b6b 0 50%, #3fd3c4 0 75%, #d6fffa 0);
}

.year strong {
  font-size: clamp(0.875rem, 0.6rem + 1.2vw, 1.375rem);
  font-weight: 800;
  font-stretch: 110%;
  letter-spacing: -0.03em;
  white-space: nowrap;
}

.year--now {
  color: #05191c;
  background: linear-gradient(118deg, #9df5e8, #b4d3ff 28%, #d6c2ff 46%, #ffc9dc 62%, #ffeab0 80%, #bdf7cf);
}

.year--now .year__label {
  color: #16393d;
}

.year--now .year__pips i {
  background: conic-gradient(#0d5c5f 0 25%, #04262b 0 50%, #13777a 0 75%, #2fa79c 0);
}

.year__now {
  position: absolute;
  right: 12px;
  top: -13px;
  padding: 3px 13px 4px;
  border-radius: 999px;
  background: var(--cyan);
  font-size: var(--text-sm);
  font-weight: 750;
}

@media (min-width: 900px) {
  .study {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: start;
  }

  .study__facts {
    grid-column: 1;
  }

  .years {
    grid-area: 1 / 2 / 3 / 3;
    gap: 16px;
  }

  .year {
    padding: 18px 16px;
  }

  .year:nth-child(1) { rotate: -3deg; translate: 0 16px; }
  .year:nth-child(3) { rotate: 3deg; translate: 0 8px; }
}
</style>
