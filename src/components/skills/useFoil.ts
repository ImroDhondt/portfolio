import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import { prefersStill } from '@/three/support'

/**
 * Lets every `[data-foil]` card below `root` catch the light. The lamp is the
 * mouse; on touch screens it hangs still while the cards scroll past it.
 */
export function useFoil(root: Ref<HTMLElement | null>) {
  const abort = new AbortController()
  let frame = 0
  let lampX = window.innerWidth * 0.6
  let lampY = window.innerHeight * 0.3

  function light() {
    frame = 0
    const cards = root.value?.querySelectorAll<HTMLElement>('[data-foil]') ?? []
    // Read everything first, then write, so the layout is measured once.
    const boxes = [...cards].map((card) => [card, card.getBoundingClientRect()] as const)
    for (const [card, box] of boxes) {
      if (box.bottom < 0 || box.top > window.innerHeight) continue
      card.style.setProperty('--lx', ((lampX - box.left) / window.innerWidth).toFixed(3))
      card.style.setProperty('--ly', ((lampY - box.top) / window.innerHeight).toFixed(3))
    }
  }

  function ask() {
    if (!frame) frame = requestAnimationFrame(light)
  }

  onMounted(() => {
    if (prefersStill()) return
    const { signal } = abort
    window.addEventListener('scroll', ask, { signal, passive: true })
    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return
        lampX = event.clientX
        lampY = event.clientY
        ask()
      },
      { signal, passive: true },
    )
    ask()
  })

  onBeforeUnmount(() => {
    abort.abort()
    cancelAnimationFrame(frame)
  })
}
