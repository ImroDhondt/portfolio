<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { motion } from 'motion-v'
import { useLocale } from '@/composables/useLocale'
import { DEMO_ANSWERS, DEMO_TIERS } from '@/data/edgeCaseDemo'
import { edgeCase } from '@/data/projects/edge-case'
import { prefersStill } from '@/three/support'
import type { DropSketch } from '@/sketches/drop'

/** One playable round of Edge Case. The falling part is a p5.js sketch. */
defineProps<{ titleId: string; link?: boolean }>()

const { t } = useI18n()
const { routeTo } = useLocale()

const liveUrl = edgeCase.links.live
const host = ref<HTMLElement | null>(null)
const picked = ref<number | null>(null)
const landed = ref<number | null>(null)
const dropping = computed(() => picked.value !== null && landed.value !== picked.value)

let sketch: DropSketch | undefined
let gone = false
let waiting: IntersectionObserver | undefined
let seen: IntersectionObserver | undefined

const status = computed(() => {
  if (dropping.value) return t('home.demoDropping')
  if (landed.value === null) return ''
  const answer = DEMO_ANSWERS[landed.value]!
  const tier = DEMO_TIERS[answer.depth - 1]!
  return t('home.demoScored', { answer: answer.label, points: tier.points, tier: tier.name })
})

function play(index: number) {
  if (dropping.value) return
  const answer = DEMO_ANSWERS[index]!
  landed.value = null
  picked.value = index
  if (sketch) sketch.drop(answer.label, answer.depth)
  else landed.value = index
}

onMounted(() => {
  // p5 is only downloaded once the demo is close to the screen.
  waiting = new IntersectionObserver(
    async ([entry]) => {
      if (!entry?.isIntersecting) return
      waiting?.disconnect()
      try {
        const [{ mountDrop }] = await Promise.all([import('@/sketches/drop'), document.fonts.ready])
        if (gone || !host.value) return
        sketch = mountDrop(host.value, prefersStill(), () => (landed.value = picked.value))
        seen = new IntersectionObserver(([view]) => sketch?.setVisible(view?.isIntersecting || dropping.value))
        seen.observe(host.value)
      } catch {
        // Without the sketch the answers still show their score.
      }
    },
    { rootMargin: '500px' },
  )
  waiting.observe(host.value!)
})

onBeforeUnmount(() => {
  gone = true
  waiting?.disconnect()
  seen?.disconnect()
  sketch?.destroy()
})
</script>

<template>
  <div class="drop">
    <div class="drop__text">
      <h2 :id="titleId">{{ t('home.demoTitle') }}</h2>
      <p class="drop__intro">{{ t('home.demoIntro') }}</p>
      <p class="drop__prompt">{{ t('home.demoPrompt') }}</p>
      <div class="drop__answers" role="group" :aria-label="t('home.demoPick')">
        <motion.button
          v-for="(answer, i) in DEMO_ANSWERS"
          :key="answer.label"
          type="button"
          class="answer"
          :class="{ 'answer--picked': picked === i }"
          :style="landed === i ? { '--tone': DEMO_TIERS[answer.depth - 1]!.color } : undefined"
          :aria-disabled="dropping"
          :while-hover="{ y: -3 }"
          :while-press="{ scale: 0.94 }"
          :transition="{ type: 'spring', stiffness: 500, damping: 22 }"
          @click="play(i)"
        >
          {{ answer.label }}
        </motion.button>
      </div>
      <p class="drop__status" role="status">{{ status }}</p>
      <div class="drop__links">
        <a class="button button--primary" :href="liveUrl" target="_blank" rel="noopener noreferrer">
          {{ t('home.demoPlay') }} ↗
        </a>
        <RouterLink v-if="link" class="drop__more" :to="routeTo('project', { slug: 'edge-case' })">
          {{ t('home.demoMore') }} →
        </RouterLink>
      </div>
    </div>
    <div ref="host" class="drop__stage" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.drop {
  display: grid;
  gap: var(--space-5) var(--space-7);
}

.drop__text {
  display: grid;
  align-content: center;
  justify-items: start;
  gap: var(--space-4);
}

.drop__intro {
  max-width: 46ch;
  color: var(--text-soft);
}

.drop__prompt {
  margin-top: var(--space-3);
  font-size: var(--text-xl);
  font-weight: 650;
}

.drop__answers {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.answer {
  min-height: 44px;
  padding: var(--space-2) var(--space-4);
  border: 1.5px solid var(--border-strong);
  border-bottom-width: 4px;
  border-radius: var(--radius-sm);
  background-color: var(--surface);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  cursor: pointer;
}

.answer:hover {
  border-color: var(--motif-edge);
}

.answer--picked {
  border-color: var(--tone, var(--text));
  color: var(--tone, var(--text));
}

.answer[aria-disabled='true'] {
  cursor: progress;
}

.drop__status {
  min-height: 1.6em;
  font-weight: 600;
}

.drop__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4) var(--space-5);
}

.drop__more {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: 600;
  text-decoration: none;
}

.drop__stage {
  position: relative;
  height: 400px;
  overflow: hidden;
  border-radius: var(--radius);
  background-color: #06181b;
  border: var(--border-width) solid var(--border);
}

.drop__stage :deep(canvas) {
  position: absolute;
  inset: 0;
  display: block;
}

/* Phones: the stage sits right above the answers, so the fall is in view. */
@media (max-width: 899px) {
  .drop__text {
    display: contents;
  }

  .drop__stage {
    order: 1;
  }

  .drop__prompt,
  .drop__answers,
  .drop__status,
  .drop__links {
    order: 2;
  }
}

@media (min-width: 900px) {
  .drop {
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
    align-items: center;
  }

  .drop__stage {
    height: 580px;
  }
}
</style>
