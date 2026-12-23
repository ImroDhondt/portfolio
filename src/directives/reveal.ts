import type { Directive } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersStill } from '@/three/support'

gsap.registerPlugin(ScrollTrigger)

const running = new WeakMap<HTMLElement, gsap.core.Tween>()

/**
 * `v-reveal` lets an element rise into place once, when it enters the screen.
 * `v-reveal="i"` staggers siblings. Nothing is hidden with reduced motion.
 */
export const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, { value }) {
    if (prefersStill()) return
    running.set(
      el,
      gsap.from(el, {
        y: 44,
        opacity: 0,
        duration: 1,
        delay: Math.min(value ?? 0, 6) * 0.07,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 94%', once: true },
      }),
    )
  },
  unmounted(el) {
    const tween = running.get(el)
    tween?.scrollTrigger?.kill()
    tween?.kill()
  },
}
