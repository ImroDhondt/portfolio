import type { Directive } from 'vue'

function follow(event: PointerEvent): void {
  const el = event.currentTarget as HTMLElement
  const box = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${event.clientX - box.left}px`)
  el.style.setProperty('--my', `${event.clientY - box.top}px`)
}

/** Tracks the pointer for the `.spotlight` style in base.css. */
export const vSpotlight: Directive<HTMLElement> = {
  mounted: (el) => el.addEventListener('pointermove', follow, { passive: true }),
  unmounted: (el) => el.removeEventListener('pointermove', follow),
}
