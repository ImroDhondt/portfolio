<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { AnimatePresence, motion } from 'motion-v'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocale } from '@/composables/useLocale'
import { archiveEntry } from '@/data/archive'
import { featuredProjects } from '@/data/projects'
import { hasWebGL, prefersStill } from '@/three/support'
import type { Hand } from '@/three/hand'

gsap.registerPlugin(ScrollTrigger)

/** Every featured project as a 3D card. The caption is the accessible part. */
const { t } = useI18n()
const { text, routeTo, locale } = useLocale()
const router = useRouter()

const canvas = ref<HTMLCanvasElement | null>(null)
const root = ref<HTMLElement | null>(null)
const flat = ref(false)
const base = import.meta.env.BASE_URL
const active = ref(Math.floor(featuredProjects.length / 2))
const project = computed(() => featuredProjects[active.value]!)

let hand: Hand | undefined
let trigger: ScrollTrigger | undefined
let gone = false

function cardTexts() {
  return featuredProjects.map((item) => ({
    slug: item.slug,
    title: item.title,
    kind: text(archiveEntry(item.slug).kind),
  }))
}

function open(index: number) {
  void router.push(routeTo('project', { slug: featuredProjects[index]!.slug }))
}

function step(by: number) {
  const count = featuredProjects.length
  active.value = (active.value + by + count) % count
}

watch(active, (index) => hand?.setActive(index))
watch(locale, () => hand?.setText(cardTexts()))

onMounted(async () => {
  if (!hasWebGL()) {
    flat.value = true
    return
  }
  try {
    const [module] = await Promise.all([
      import('@/three/hand'),
      // The name plates are painted with the site's own typeface.
      document.fonts.load('750 40px "Archivo Variable"').catch(() => undefined),
    ])
    if (gone || !canvas.value) return
    hand = new module.Hand(canvas.value, {
      cards: cardTexts(),
      active: active.value,
      onActive: (index) => (active.value = index),
      onOpen: open,
      onFail: () => {
        hand?.destroy()
        hand = undefined
        flat.value = true
      },
    })
    hand.deal()
    if (!prefersStill()) {
      trigger = ScrollTrigger.create({
        trigger: root.value,
        start: 'bottom bottom',
        end: 'bottom top',
        onUpdate: ({ progress }) => {
          if (hand) hand.scroll = progress
        },
      })
    }
  } catch {
    flat.value = true
  }
})

onBeforeUnmount(() => {
  gone = true
  trigger?.kill()
  hand?.destroy()
})
</script>

<template>
  <div ref="root" class="hand" role="group" :aria-label="t('home.handLabel')">
    <canvas v-if="!flat" ref="canvas" class="hand__canvas" aria-hidden="true"></canvas>
    <div v-else class="hand__flat" aria-hidden="true">
      <div
        v-for="(item, i) in featuredProjects"
        :key="item.slug"
        class="flat"
        :class="{ 'flat--active': i === active }"
        :style="{ '--i': i - (featuredProjects.length - 1) / 2, '--hue': archiveEntry(item.slug).hue }"
        @click="i === active ? open(i) : (active = i)"
      >
        <img :src="`${base}art/${item.slug}/card-full.webp`" alt="" width="732" height="900" />
      </div>
    </div>

    <div class="container hand__bar">
      <button type="button" class="hand__step" :aria-label="t('home.handPrevious')" @click="step(-1)">
        <span aria-hidden="true">←</span>
      </button>
      <div class="hand__caption" aria-live="polite">
        <AnimatePresence mode="wait" :initial="false">
          <motion.div
            :key="project.slug"
            :initial="{ opacity: 0, y: 10 }"
            :animate="{ opacity: 1, y: 0 }"
            :exit="{ opacity: 0, y: -8 }"
            :transition="{ duration: 0.14 }"
          >
            <RouterLink class="hand__title" :to="routeTo('project', { slug: project.slug })">
              {{ project.title }} <span aria-hidden="true">→</span>
            </RouterLink>
            <p class="hand__tagline">{{ text(project.tagline) }}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <button type="button" class="hand__step" :aria-label="t('home.handNext')" @click="step(1)">
        <span aria-hidden="true">→</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.hand__canvas {
  display: block;
  width: 100%;
  height: var(--hand-height);
  mask-image: linear-gradient(#000 95%, transparent);
  /* Sideways swipes move the hand; up and down always scrolls the page. */
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
}

.hand__bar {
  display: grid;
  grid-template-columns: auto minmax(0, 34rem) auto;
  justify-content: center;
  align-items: center;
  gap: var(--space-4);
}

.hand__caption {
  min-height: 4.4rem;
  text-align: center;
}

.hand__title {
  display: inline-block;
  padding-block: 9px;
  font-size: var(--text-lg);
  font-weight: 700;
  font-stretch: 112%;
  color: var(--text);
  text-decoration: none;
}

.hand__title:hover {
  color: var(--cyan-bright);
}

.hand__tagline {
  margin-inline: auto;
  font-size: var(--text-sm);
  color: var(--text-soft);
}

.hand__step {
  width: 44px;
  height: 44px;
  border: var(--border-width) solid var(--border-strong);
  border-radius: 50%;
  background-color: var(--surface);
  cursor: pointer;
  transition:
    border-color var(--transition),
    transform 420ms var(--ease-out);
}

.hand__step:hover {
  border-color: var(--cyan);
}

.hand__step:active {
  transform: scale(0.88);
}

.hand__flat {
  display: flex;
  justify-content: center;
  height: var(--hand-height);
  padding-top: var(--space-6);
}

.flat {
  flex: none;
  width: 190px;
  height: 272px;
  margin-inline: -18px;
  overflow: hidden;
  border: 2px solid color-mix(in srgb, var(--hue) 60%, var(--border));
  border-radius: var(--radius);
  background-color: var(--surface);
  cursor: pointer;
  transform: translateY(calc(var(--i) * var(--i) * 5px)) rotate(calc(var(--i) * 4deg));
  transition: transform 300ms var(--ease-out);
}

.flat img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.flat--active {
  z-index: 1;
  transform: translateY(-14px) scale(1.06);
}
</style>
