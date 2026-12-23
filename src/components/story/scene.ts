import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersStill } from '@/three/support'

gsap.registerPlugin(ScrollTrigger)

/** Runs GSAP code for one element and undoes all of it on unmount. */
export function useScene(root: Ref<HTMLElement | null>, build: (el: HTMLElement) => void): void {
  let context: gsap.Context | undefined
  onMounted(() => {
    const el = root.value
    if (!el || prefersStill()) return
    context = gsap.context(() => build(el), el)
  })
  onBeforeUnmount(() => context?.revert())
}

/**
 * How far the reader has scrolled through an element, 0 to 1. It is 1 without
 * motion, so drawings that depend on it are complete.
 */
export function useProgress(root: Ref<HTMLElement | null>, start = 'top 85%', end = 'center 45%'): Ref<number> {
  const progress = ref(1)
  useScene(root, (el) => {
    const state = { value: 0 }
    progress.value = 0
    gsap.to(state, {
      value: 1,
      ease: 'none',
      onUpdate: () => (progress.value = state.value),
      scrollTrigger: { trigger: el, start, end, scrub: 0.5 },
    })
  })
  return progress
}

/** Whether an element is on screen. Loops use it to rest when nobody looks. */
export function useOnScreen(root: Ref<HTMLElement | null>, change?: (seen: boolean) => void): Ref<boolean> {
  const seen = ref(false)
  let observer: IntersectionObserver | undefined
  onMounted(() => {
    if (!root.value) return
    observer = new IntersectionObserver(
      ([entry]) => {
        seen.value = entry?.isIntersecting ?? false
        change?.(seen.value)
      },
      { threshold: 0.25 },
    )
    observer.observe(root.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
  return seen
}

/** The share of `progress` between two points, as 0 to 1. */
export function part(progress: number, from: number, to: number): number {
  return Math.min(Math.max((progress - from) / (to - from), 0), 1)
}

export { gsap, ScrollTrigger, prefersStill }
