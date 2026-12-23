<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocale } from '@/composables/useLocale'
import { currentlyLearning } from '@/data/skills'
import { prefersStill } from '@/three/support'

gsap.registerPlugin(ScrollTrigger)

/** What Imro is learning now, as cards that are still being drawn. */
const { t } = useI18n()
const { text } = useLocale()
const root = ref<HTMLElement | null>(null)
let media: gsap.Context | undefined

/** Pencil strokes per card, on a 200 by 150 sheet. Order follows the data. */
const sketches: { guides: string[]; lines: string[] }[] = [
  {
    // Orbits around a core.
    guides: ['M100 8v134', 'M18 75h164', 'M42 18l116 114', 'M158 18 42 132', 'M100 17a58 58 0 1 0 .1 0'],
    lines: [
      'M36 75c0-12 29-22 64-22s64 10 64 22-29 22-64 22-64-10-64-22z',
      'M68 19.6c10.4-6 33.6 14 51 44.4s23.4 60.4 13 66.4-33.6-14-51-44.4-23.4-60.4-13-66.4z',
      'M132 19.6c-10.4-6-33.6 14-51 44.4s-23.4 60.4-13 66.4 33.6-14 51-44.4 23.4-60.4 13-66.4z',
      'M100 66a9 9 0 1 0 .1 0',
      'M95 70l9 10M93 75l6 6M100 68l7 8',
    ],
  },
  {
    // A planet with its moon.
    guides: ['M92 12v132', 'M20 80h160', 'M92 14a66 66 0 1 0 .1 0', 'M92 80l56-52'],
    lines: [
      'M92 34a46 46 0 1 0 .1 0',
      'M112 48a14 14 0 1 0 .1 0',
      'M150 14a13 13 0 1 0 .1 0',
      'M56 100c14 18 40 26 62 14M52 90c4 8 8 14 14 20M64 112c12 9 28 12 42 9M50 80c1 5 2 8 4 12',
      'M145 32l10-10M148 36l11-11',
    ],
  },
  {
    // Stacked blocks to climb.
    guides: ['M20 128 180 36', 'M20 36l160 92', 'M100 6v138', 'M44 20v118', 'M156 20v118'],
    lines: [
      'M100 74l36 20v36l-36 18-36-18V94z',
      'M64 94l36 20 36-20M100 114v34',
      'M124 24l28 15v28l-28 15-28-15V39z',
      'M96 39l28 16 28-16M124 55v27',
      'M70 100v28M76 103v28M82 107v28M88 110v28M101 44v22M106 47v22M111 50v22',
      'M52 24l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z',
    ],
  },
  {
    // A building in its scaffold, ready to ship.
    guides: ['M16 132h168', 'M46 10v130', 'M154 10v130', 'M16 92h168', 'M16 52h168'],
    lines: [
      'M46 132V92h50v40M104 132V92h50v40M75 92V52h50v40',
      'M46 132h108',
      'M100 52V16M100 16l26 10-26 9',
      'M54 104h34M54 116h34M112 104h34M112 116h34M83 64h34M83 76h34',
      'M60 92l15-20M140 92l-15-20',
    ],
  },
]

onMounted(() => {
  if (prefersStill()) return
  media = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('.sheet').forEach((sheet, i) => {
      const line = gsap.timeline({
        delay: i * 0.12,
        scrollTrigger: { trigger: sheet, start: 'top 88%', once: true },
      })
      line
        .from(sheet, { y: 28, duration: 0.8, ease: 'expo.out', clearProps: 'transform' })
        .from(sheet.querySelectorAll('.sheet__guide'), { strokeDashoffset: 1, duration: 0.5, stagger: 0.06, ease: 'power1.inOut' }, 0.2)
        .from(sheet.querySelectorAll('.sheet__line'), { strokeDashoffset: 1, duration: 0.9, stagger: 0.16, ease: 'power2.inOut' }, 0.45)
    })
  }, root.value!)
})

onBeforeUnmount(() => media?.revert())
</script>

<template>
  <section class="learning">
    <div class="learning__head">
      <h2>{{ t('home.learningTitle') }}</h2>
      <p>{{ t('skillsPage.learningIntro') }}</p>
    </div>
    <ul ref="root" class="learning__sheets">
      <li v-for="(item, i) in currentlyLearning" :key="item.name" class="sheet" :style="{ '--tilt': `${[-0.8, 0.5, -0.4, 0.9][i % 4]}deg` }">
        <svg class="sheet__art" viewBox="0 0 200 150" aria-hidden="true">
          <path v-for="d in sketches[i % 4]!.guides" :key="d" class="sheet__guide" :d="d" pathLength="1" />
          <path v-for="d in sketches[i % 4]!.lines" :key="d" class="sheet__line" :d="d" pathLength="1" />
        </svg>
        <h3 class="sheet__name">{{ item.name }}</h3>
        <p class="sheet__note">{{ text(item.note) }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.learning {
  padding-block: var(--space-9) var(--space-8);
}

.learning__head {
  display: grid;
  gap: var(--space-3);
  margin-bottom: var(--space-6);
}

.learning__head h2 {
  font-size: var(--text-4xl);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

.learning__head p {
  font-size: var(--text-lg);
  color: var(--text-soft);
}

.learning__sheets {
  display: grid;
  gap: var(--space-5);
}

/* Drawing paper: the one light surface on the table. */
.sheet {
  padding: 14px 18px 20px;
  border-radius: 13px;
  rotate: var(--tilt);
  color: #23302f;
  background:
    linear-gradient(#2a6a7022 1px, transparent 1px) 0 0 / 16px 16px,
    linear-gradient(90deg, #2a6a7022 1px, transparent 1px) 0 0 / 16px 16px,
    linear-gradient(160deg, #dcd6c5, #c9c1aa);
  box-shadow: 0 16px 30px -12px rgb(0 0 0 / 0.65);
}

.sheet__art {
  width: 100%;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.sheet__guide,
.sheet__line {
  stroke-dasharray: 1;
  stroke-dashoffset: 0;
}

.sheet__guide {
  stroke: #4d8a93;
  stroke-width: 0.7;
  opacity: 0.6;
}

.sheet__line {
  stroke: #26302f;
  stroke-width: 2;
}

.sheet__name {
  margin-top: var(--space-3);
  font-size: var(--text-xl);
  font-weight: 700;
}

.sheet__note {
  margin-top: 6px;
  font-size: 0.9375rem;
  line-height: 1.45;
  color: #3d4a48;
}

/* Phones: drawing beside the text, so four sheets fit on one screen. */
@media (max-width: 619px) {
  .sheet {
    display: grid;
    grid-template-columns: 38% 1fr;
    grid-template-rows: auto 1fr;
    column-gap: var(--space-4);
    padding-block: 16px;
  }

  .sheet__art {
    grid-row: 1 / -1;
    align-self: center;
  }

  .sheet__name {
    margin-top: 0;
    font-size: var(--text-lg);
  }
}

@media (min-width: 620px) {
  .learning__sheets {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1040px) {
  .learning__sheets {
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-4);
  }
}
</style>
