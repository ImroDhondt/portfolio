<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap, useScene } from '../scene'

/** The town map from the game, lying on the table like a board. */
const { t } = useI18n()
const src = `${import.meta.env.BASE_URL}shots/freeze-or-sneeze/city-map.webp`
const root = ref<HTMLElement | null>(null)
useScene(root, (el) => {
  gsap.fromTo(
    '.town__board',
    { rotateX: 58, rotateZ: -24, scale: 0.82 },
    { rotateX: 12, rotateZ: -4, scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center 45%', scrub: 0.5 } },
  )
})
</script>

<template>
  <div ref="root" class="town">
    <img class="town__board" :src="src" :alt="t('story.town.label')" width="908" height="1168" loading="lazy" decoding="async" />
  </div>
</template>

<style scoped>
.town {
  perspective: 1300px;
}

.town__board {
  width: min(100%, 620px);
  height: auto;
  margin-inline: auto;
  border: 10px solid #1c454b;
  border-radius: clamp(24px, 3vw, 40px);
  box-shadow:
    0 14px 0 #123238,
    0 70px 80px -30px rgb(1 10 12 / 0.95);
}
</style>
