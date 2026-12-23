<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import gsap from 'gsap'
import { useMediaQuery } from '@/composables/useMediaQuery'
import { subjectX } from '@/components/gallery/focus'
import type { Project } from '@/types/content'
import ProjectCard from './ProjectCard.vue'

/**
 * The gallery. With a mouse the cards stand side by side in a fan and the one
 * you point at unfolds. Tablets and small windows get a plain grid. Phones get
 * a pile that you deal through by scrolling, held in place by `sticky` only.
 */
const props = defineProps<{ projects: Project[] }>()

const { t } = useI18n()
const fan = useMediaQuery('(min-width: 960px) and (min-height: 560px) and (hover: hover)')
const pile = useMediaQuery('(max-width: 719px) and (orientation: portrait)')
const still = useMediaQuery('(prefers-reduced-motion: reduce)')
const root = ref<HTMLElement | null>(null)
const chosen = ref(props.projects[0]?.slug)
/** Falls back to the first card when the filters removed the open one. */
const openIndex = computed(() => Math.max(0, props.projects.findIndex((project) => project.slug === chosen.value)))

let timer = 0
let context: gsap.Context | undefined
let observer: IntersectionObserver | undefined
const seen = ref(new Set<string>())

function point(slug: string, event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  // A short wait, so crossing the row does not open every card on the way.
  window.clearTimeout(timer)
  timer = window.setTimeout(() => (chosen.value = slug), 70)
}

function cancel() {
  window.clearTimeout(timer)
}

function open(slug: string) {
  window.clearTimeout(timer)
  chosen.value = slug
}

function lean(event: PointerEvent) {
  if (!fan.value || still.value || !root.value) return
  const box = root.value.getBoundingClientRect()
  gsap.to(root.value, {
    '--px': ((event.clientX - box.left) / box.width) * 2 - 1,
    '--py': ((event.clientY - box.top) / box.height) * 2 - 1,
    duration: 0.8,
    ease: 'power3.out',
    overwrite: 'auto',
  })
}

/** Without the fan a card opens once it is in view; in the pile only the top one. */
function isOpen(slug: string, index: number) {
  if (fan.value) return index === openIndex.value
  if (!seen.value.has(slug)) return false
  return !pile.value || !props.projects.slice(index + 1).some((project) => seen.value.has(project.slug))
}

/** In the pile, a subject rises out of its card once the card is in view. */
function watchPile() {
  observer?.disconnect()
  if (fan.value || !root.value) return
  observer = new IntersectionObserver(
    (entries) => {
      const next = new Set(seen.value)
      for (const entry of entries) {
        const slug = (entry.target as HTMLElement).dataset.slug!
        if (entry.isIntersecting) next.add(slug)
        else next.delete(slug)
      }
      seen.value = next
    },
    { threshold: 0.45 },
  )
  root.value.querySelectorAll('[data-slug]').forEach((item) => observer!.observe(item))
}

onMounted(() => {
  watchPile()
  if (still.value || !fan.value) return
  // The deal: cards come up from the edge of the table, one after another.
  context = gsap.context(() => {
    gsap.from('.gallery__item', {
      y: () => window.innerHeight * 0.75,
      rotation: 4,
      duration: 0.95,
      ease: 'expo.out',
      stagger: 0.065,
      clearProps: 'transform',
    })
  }, root.value!)
})

watch([fan, pile, () => props.projects], () => void nextTick(watchPile))

onBeforeUnmount(() => {
  window.clearTimeout(timer)
  observer?.disconnect()
  if (root.value) gsap.killTweensOf(root.value)
  context?.revert()
})
</script>

<template>
  <div
    ref="root"
    class="gallery"
    :class="fan ? 'gallery--fan' : 'gallery--full'"
    :style="{ '--n': projects.length }"
    @pointermove="lean"
  >
    <TransitionGroup tag="ul" name="deal" class="gallery__row" :aria-label="t('projectsPage.galleryLabel')">
      <li
        v-for="(project, index) in projects"
        :key="project.slug"
        class="gallery__item"
        :class="{ 'gallery__item--open': index === openIndex }"
        :data-slug="project.slug"
        :style="{ '--i': index, '--focus': subjectX(project.slug), zIndex: fan ? 20 - Math.abs(index - openIndex) : undefined }"
        @pointerenter="point(project.slug, $event)"
        @pointerleave="cancel"
        @focusin="open(project.slug)"
      >
        <ProjectCard
          :project="project"
          :open="isOpen(project.slug, index)"
          :distance="fan ? index - openIndex : 0"
          :eager="fan ? index < 7 : index < 2"
        />
      </li>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.gallery--fan {
  --height: clamp(480px, 100svh - var(--above, 318px), 780px);
  container-type: size;
  height: var(--height);
  margin-bottom: 74px;
}

/* Laptops: the page head is lower there, see ProjectsView. */
@media (max-height: 820px) {
  .gallery--fan {
    --above: 262px;
  }
}

.gallery__row {
  position: relative;
}

.gallery--fan .gallery__row {
  /* Folded cards share just under half of the table, the open one takes the rest. */
  --hand: 98.4cqw;
  --folded: min(23cqw, 47cqw / max(var(--n) - 1, 1));
  --open: calc(var(--hand) - (var(--n) - 1) * var(--folded));
  --art-w: max(100cqh * 1.8, var(--open) * 0.86);
  --title-size: clamp(2rem, min(3.6cqw, 9cqh), 3.6rem);
  display: flex;
  width: var(--hand);
  height: 100%;
  margin-inline: auto;
}

.gallery--fan .gallery__item {
  /* The subject stands in the middle of a folded card. */
  --art-x: calc(var(--folded) / 2 - var(--focus) * var(--art-w));
  /* A picture taller than the card loses its floor, never its top. */
  --art-bottom: min(0px, 100cqh - var(--art-w) * 0.5625);
  position: relative;
  flex: none;
  width: var(--folded);
  height: 100%;
  transition:
    width 720ms var(--ease-out),
    opacity 420ms ease,
    transform 620ms var(--ease-out);
}

/* Neighbours overlap a little, like cards in a hand. */
.gallery--fan .gallery__item > :deep(.card) {
  width: calc(100% + 24px);
  margin-left: -12px;
}

.gallery--fan .gallery__item--open {
  /* Open, it moves to the right to leave room for the text. */
  --art-x: max(var(--open) * 0.73 - var(--focus) * var(--art-w), var(--open) - var(--art-w) + 24px);
  width: var(--open);
}

.gallery--fan .deal-enter-from,
.gallery--fan .deal-leave-to {
  width: 0;
  opacity: 0;
  transform: translateY(40%) rotate(3deg);
}

/* Full cards: a grid, and a pile on phones ----------------------------- */

.gallery--full .gallery__row {
  /* Never tied to the height of the window: on phones that changes while you
     scroll, when the address bar slides away. */
  --height: clamp(530px, 142vw, 640px);
  --title-size: clamp(1.9rem, 8.6vw, 3rem);
  display: grid;
  gap: var(--space-7);
}

.gallery--full .gallery__item {
  --art-w: max(var(--height) * 1.18, 100cqw);
  /* The subject goes to the middle, as far as the picture reaches. */
  --art-x: clamp(100cqw - var(--art-w), 50cqw - var(--focus) * var(--art-w), 0px);
  --art-bottom: calc(var(--height) - var(--art-w) * 0.5625 - 8px);
  container-type: inline-size;
  height: var(--height);
}

@media (min-width: 720px) {
  .gallery--full .gallery__row {
    --height: 560px;
    --title-size: 2.6rem;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-6) var(--space-5);
  }

  /* One wide card first, and one last when a card would stand alone. */
  .gallery--full .gallery__item:first-child,
  .gallery--full .gallery__item:last-child:nth-child(even) {
    --height: 600px;
    grid-column: 1 / -1;
  }
}

@media (max-width: 719px) and (orientation: portrait) {
  .gallery--full .gallery__item {
    position: sticky;
    top: calc(84px + var(--i) * 5px);
  }

  /* A card reached by keyboard comes out of the pile. */
  .gallery--full .gallery__item:focus-within {
    z-index: 5;
  }
}

.gallery--full .deal-enter-active,
.gallery--full .deal-leave-active {
  transition:
    opacity 320ms ease,
    transform 420ms var(--ease-out);
}

.gallery--full .deal-enter-from,
.gallery--full .deal-leave-to {
  opacity: 0;
  transform: translateY(60px) rotate(3deg);
}

.gallery--full .deal-leave-active {
  position: absolute;
  width: 100%;
}
</style>
