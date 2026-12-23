<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import gsap from 'gsap'
import { profile } from '@/data/profile'

/**
 * Imro's own card: the year from which an internship can start, on a burst of
 * the seven project colours. Decorative; the page says the same in text.
 */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
let context: gsap.Context | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const area = root.value!.closest<HTMLElement>('[data-card-area]') ?? root.value!
  const card = root.value!.querySelector<HTMLElement>('.ace__card')!
  const turnX = gsap.quickTo(card, 'rotationX', { duration: 0.9, ease: 'power3.out' })
  const turnY = gsap.quickTo(card, 'rotationY', { duration: 0.9, ease: 'power3.out' })
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    const box = root.value!.getBoundingClientRect()
    const clamp = gsap.utils.clamp(-1, 1)
    turnY(clamp((event.clientX - box.left - box.width / 2) / 420) * 16)
    turnX(clamp((event.clientY - box.top - box.height / 2) / 420) * -13)
  }
  const rest = () => {
    turnX(0)
    turnY(0)
  }
  area.addEventListener('pointermove', move, { passive: true })
  area.addEventListener('pointerleave', rest)
  context = gsap.context(() => {
    // The rays only turn while the card is on screen.
    const spin = gsap.to('.ace__rays', { rotation: 360, duration: 120, ease: 'none', repeat: -1, paused: true })
    const seen = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? spin.play() : spin.pause()))
    seen.observe(root.value!)
    return () => {
      seen.disconnect()
      area.removeEventListener('pointermove', move)
      area.removeEventListener('pointerleave', rest)
    }
  }, root.value!)
})

onBeforeUnmount(() => context?.revert())
</script>

<template>
  <div ref="root" class="ace" aria-hidden="true">
    <div class="ace__card">
      <div class="ace__window">
        <div class="ace__rays"></div>
        <div class="ace__vignette"></div>
      </div>
      <p class="ace__year"><span>20</span><span>27</span></p>
      <div class="ace__gem"></div>
      <div class="ace__plate">
        <p class="ace__name">{{ profile.name }}</p>
        <p class="ace__kind">{{ t('contactPage.cardKind') }}</p>
      </div>
      <div class="ace__shine"></div>
    </div>
  </div>
</template>

<style scoped>
.ace {
  container-type: inline-size;
  width: 100%;
  max-width: 380px;
  aspect-ratio: 200 / 286;
  perspective: 1100px;
}

.ace__card {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 8.5cqw;
  background: linear-gradient(155deg, #2a6a72, #0e363c 26%, #08262a 75%, #14454c);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.28) inset,
    0 -2px 0 rgba(1, 10, 12, 0.5) inset,
    0 40px 70px -22px rgba(1, 10, 12, 0.95);
  transform-style: preserve-3d;
}

.ace__window {
  position: absolute;
  inset: 5.5cqw 5.5cqw 29cqw;
  overflow: hidden;
  border: 1.1cqw solid var(--cyan);
  border-radius: 6cqw;
  background-color: #04171a;
}

.ace__rays {
  position: absolute;
  inset: -45%;
  background: repeating-conic-gradient(
    from 0deg at 50% 50%,
    var(--motif-edge) 0 8deg,
    #07262b 8deg 17.14deg,
    var(--motif-keepers) 17.14deg 25.14deg,
    #07262b 25.14deg 34.28deg,
    var(--cyan) 34.28deg 42.28deg,
    #07262b 42.28deg 51.42deg,
    var(--blue) 51.42deg 59.42deg,
    #07262b 59.42deg 68.56deg,
    var(--motif-freeze) 68.56deg 76.56deg,
    #07262b 76.56deg 85.7deg,
    var(--motif-ghost) 85.7deg 93.7deg,
    #07262b 93.7deg 102.857deg
  );
}

.ace__vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 50%, rgba(4, 23, 26, 0.72) 12%, transparent 48%, rgba(4, 23, 26, 0.6) 100%);
}

/* Solid letters: stacked shadows make the side walls. */
.ace__year {
  position: absolute;
  inset: 6cqw 0 29cqw;
  display: grid;
  align-content: center;
  justify-items: center;
  max-width: none;
  font-size: 57cqw;
  font-weight: 900;
  font-stretch: 125%;
  line-height: 0.76;
  letter-spacing: -0.06em;
  color: #f7fffc;
  text-shadow:
    0.006em 0.008em 0 #c9e9e3,
    0.012em 0.016em 0 #45b5a9,
    0.018em 0.024em 0 #41ada1,
    0.024em 0.032em 0 #3ca59a,
    0.03em 0.04em 0 #379c92,
    0.036em 0.048em 0 #32938a,
    0.042em 0.056em 0 #2d8a81,
    0.048em 0.064em 0 #288178,
    0.054em 0.072em 0 #22766e,
    0.06em 0.08em 0 #1c6a63,
    0.09em 0.14em 0.09em rgba(1, 10, 12, 0.75);
  transform: translateZ(46px) rotate(-6deg);
}

.ace__year span {
  margin-right: 0.06em;
}

.ace__gem {
  position: absolute;
  bottom: 25.4cqw;
  left: 50%;
  width: 13cqw;
  height: 8cqw;
  margin-left: -6.5cqw;
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
  background: conic-gradient(#2aa79a 25%, #1a7f76 0 50%, #5cead9 0 75%, #b3fff5 0);
  transform: translateZ(18px);
}

.ace__plate {
  position: absolute;
  inset: auto 5cqw 7cqw;
  display: grid;
  gap: 1cqw;
  text-align: center;
  line-height: 1.1;
}

.ace__name {
  max-width: none;
  font-size: 9.6cqw;
  font-weight: 850;
  font-stretch: 118%;
  letter-spacing: -0.025em;
}

.ace__kind {
  max-width: none;
  font-size: 4.5cqw;
  font-weight: 600;
  color: var(--cyan);
}

.ace__shine {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(115deg, transparent 32%, rgba(255, 255, 255, 0.13) 46%, transparent 58%);
  pointer-events: none;
}
</style>
