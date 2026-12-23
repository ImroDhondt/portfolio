<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocale } from '@/composables/useLocale'
import { archiveEntry } from '@/data/archive'
import { achievements } from '@/data/capabilities'
import { findProject } from '@/data/projects'
import { prefersStill } from '@/three/support'
import ArtScene from '@/components/art/ArtScene.vue'

gsap.registerPlugin(ScrollTrigger)

/** The two achievements, each played on top of the art of its project. */
const { t } = useI18n()
const { text, routeTo } = useLocale()
const root = ref<HTMLElement | null>(null)
const zoom = reactive(achievements.map(() => 0))
let media: gsap.Context | undefined

onMounted(() => {
  if (prefersStill()) return
  media = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('.scene').forEach((scene, i) => {
      ScrollTrigger.create({
        trigger: scene,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: ({ progress }) => (zoom[i] = progress * 0.35),
      })
      gsap.from(scene.querySelector('.scene__words'), {
        y: 90,
        rotation: i % 2 ? 4 : -4,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: scene, start: 'top 55%', once: true },
      })
    })
  }, root.value!)
})

onBeforeUnmount(() => media?.revert())
</script>

<template>
  <section ref="root" class="proud">
    <h2>{{ t('about.achievementsTitle') }}</h2>
    <article
      v-for="(item, i) in achievements"
      :key="item.project"
      class="scene"
      :class="{ 'scene--mirrored': i % 2 }"
      :style="{ '--hue': archiveEntry(item.project).hue }"
      data-art-area
    >
      <div class="scene__art">
        <ArtScene :slug="item.project" size="wide" :zoom="zoom[i]" />
      </div>
      <div class="scene__words">
        <h3>{{ text(item.title) }}</h3>
        <p>{{ text(item.body) }}</p>
        <RouterLink class="scene__link" :to="routeTo('project', { slug: item.project })">
          <span>{{ findProject(item.project)?.title }}</span>
          <span class="scene__go">{{ t('about.seeProject') }} <span aria-hidden="true">→</span></span>
        </RouterLink>
      </div>
    </article>
  </section>
</template>

<style scoped>
.proud {
  display: grid;
  gap: var(--space-7);
}

.proud h2 {
  font-size: var(--text-4xl);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  letter-spacing: var(--speak-tracking);
  line-height: 1.06;
}

.scene__art {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border: 1.5px solid color-mix(in oklab, var(--hue) 65%, transparent);
  border-radius: 20px;
  box-shadow:
    0 0 0 8px #14404799,
    0 34px 70px -24px rgb(0 0 0 / 0.85);
}

/* The text is a card of its own, laid over the corner of the picture. */
.scene__words {
  position: relative;
  display: grid;
  gap: var(--space-3);
  margin: -3.5rem 0.75rem 0;
  padding: 1.35rem 1.25rem 0.75rem;
  border-radius: 16px;
  background: linear-gradient(165deg, #2f6871, #143e45 18%, #0b2a30 75%, #164149);
  box-shadow:
    inset 0 1px 0 rgb(214 255 248 / 0.45),
    inset 0 0 0 1px rgb(150 220 215 / 0.2),
    0 22px 44px -14px rgb(0 0 0 / 0.85);
}

.scene__words h3 {
  font-size: clamp(1.45rem, 1.1rem + 1.4vw, 2.2rem);
  font-weight: 700;
  font-stretch: 108%;
  letter-spacing: -0.035em;
  line-height: 1.06;
}

.scene__words p {
  color: var(--text-soft);
}

.scene__link {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0 var(--space-4);
  min-height: 52px;
  border-top: 1px solid color-mix(in oklab, var(--hue) 45%, transparent);
  font-weight: 680;
  color: var(--text);
  text-decoration: none;
}

.scene__go {
  color: var(--hue);
}

.scene__link:hover .scene__go {
  text-decoration: underline;
}

@media (min-width: 900px) {
  .scene {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    align-items: end;
  }

  .scene__art {
    grid-area: 1 / 1 / 2 / 11;
  }

  .scene__words {
    grid-area: 1 / 8 / 2 / 13;
    margin: 0;
    padding: 1.9rem 1.9rem 0.9rem;
    translate: 0 2.6rem;
  }

  .scene--mirrored .scene__art {
    grid-area: 1 / 3 / 2 / 13;
  }

  .scene--mirrored .scene__words {
    grid-area: 1 / 1 / 2 / 6;
  }

  .scene + .scene {
    margin-top: var(--space-7);
  }
}
</style>
