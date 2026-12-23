<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap } from 'gsap'
import { useLocale } from '@/composables/useLocale'
import { profile } from '@/data/profile'
import { prefersStill } from '@/three/support'
import ProjectHand from '@/components/hand/ProjectHand.vue'

const { t } = useI18n()
const { text, routeTo } = useLocale()

const root = ref<HTMLElement | null>(null)
const words = profile.name.split(' ').map((word) => [...word])
let context: gsap.Context | undefined
let abort: AbortController | undefined

/** Letters widen near the pointer, using the width axis of the typeface. */
function stretchNearPointer(letters: HTMLElement[]) {
  abort = new AbortController()
  const setters = letters.map((letter) => gsap.quickTo(letter, '--w', { duration: 0.5, ease: 'power3' }))
  const name = root.value!.querySelector<HTMLElement>('.hero__name')!
  const rest = () => setters.forEach((set) => set(REST))
  name.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return
      letters.forEach((letter, i) => {
        const box = letter.getBoundingClientRect()
        const distance = Math.abs(event.clientX - (box.left + box.width / 2))
        const near = Math.max(0, 1 - distance / 260)
        setters[i]!(REST - 26 + near * 51)
      })
    },
    { signal: abort.signal },
  )
  name.addEventListener('pointerleave', rest, { signal: abort.signal })
}

const REST = 100

onMounted(() => {
  if (prefersStill()) return
  context = gsap.context(() => {
    const letters = gsap.utils.toArray<HTMLElement>('.hero__letter')
    gsap
      .timeline({ onComplete: () => stretchNearPointer(letters) })
      .from(letters, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.035 })
      .fromTo(letters, { '--w': 62 }, { '--w': REST, duration: 1.3, ease: 'elastic.out(1, 0.7)', stagger: 0.035 }, 0.1)
      .from('.hero__side > *', { y: 24, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0.35)
  }, root.value!)
})

onBeforeUnmount(() => {
  abort?.abort()
  context?.revert()
})
</script>

<template>
  <section ref="root" class="hero" aria-labelledby="hero-name">
    <div class="container hero__top">
      <h1 id="hero-name" class="hero__name" :aria-label="profile.name">
        <span v-for="(word, w) in words" :key="w" class="hero__word" aria-hidden="true">
          <span v-for="(letter, i) in word" :key="i" class="hero__letter">{{ letter }}</span>
        </span>
      </h1>
      <div class="hero__side">
        <p class="hero__positioning">{{ text(profile.positioning) }}</p>
        <div class="hero__actions">
          <RouterLink class="button button--primary" :to="routeTo('projects')">
            {{ t('actions.viewProjects') }}
          </RouterLink>
          <RouterLink class="button" :to="routeTo('contact')">{{ t('nav.contact') }}</RouterLink>
        </div>
        <p class="status-line">
          <span class="status-line__dot" aria-hidden="true"></span>
          {{ text(profile.availabilityShort) }}
        </p>
      </div>
    </div>
    <ProjectHand />
  </section>
</template>

<style scoped src="./home-hero.css"></style>
