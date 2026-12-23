<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersStill } from '@/three/support'

gsap.registerPlugin(ScrollTrigger)

/** A statement whose words light up while it scrolls by. Readable before that, too. */
const props = defineProps<{ text: string }>()
const root = ref<HTMLElement | null>(null)
const words = computed(() => props.text.split(' '))
let tween: gsap.core.Tween | undefined

function light() {
  tween?.scrollTrigger?.kill()
  tween?.kill()
  if (prefersStill() || !root.value) return
  tween = gsap.from(root.value.children, {
    color: '#7f9c9a',
    stagger: 0.12,
    duration: 0.5,
    ease: 'none',
    scrollTrigger: { trigger: root.value, start: 'top 82%', end: 'bottom 48%', scrub: 0.4 },
  })
}

onMounted(light)
watch(words, light, { flush: 'post' })

onBeforeUnmount(() => {
  tween?.scrollTrigger?.kill()
  tween?.kill()
})
</script>

<template>
  <p ref="root"><template v-for="(word, i) in words" :key="`${i}-${word}`"><span>{{ word }}</span>{{ ' ' }}</template></p>
</template>
