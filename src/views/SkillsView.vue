<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { gsap } from 'gsap'
import { Flip } from 'gsap/Flip'
import { useSeo } from '@/composables/useSeo'
import { useMediaQuery } from '@/composables/useMediaQuery'
import { skills } from '@/data/skills'
import { prefersStill } from '@/three/support'
import DeckControls from '@/components/skills/DeckControls.vue'
import LearningSketches from '@/components/skills/LearningSketches.vue'
import LevelGem from '@/components/skills/LevelGem.vue'
import LevelLegend from '@/components/skills/LevelLegend.vue'
import SkillCard from '@/components/skills/SkillCard.vue'
import SuitMark from '@/components/skills/SuitMark.vue'
import { layTable, pickSkills, type DeckState } from '@/components/skills/deck'
import { suits } from '@/components/skills/suits'
import { useFoil } from '@/components/skills/useFoil'

gsap.registerPlugin(Flip)

const { t } = useI18n()

useSeo({
  title: () => t('meta.skills'),
  description: () => t('meta.skillsDescription'),
})

const everything = (): DeckState => ({ by: 'suit', suit: null, level: null, project: null, query: '' })
const state = reactive(everything())
const turned = ref<string | null>(null)
/** The card in the hand of the visitor; it lies on top while it moves. */
const lifted = ref<string | null>(null)

const root = ref<HTMLElement | null>(null)
const table = ref<HTMLElement | null>(null)
const huge = useMediaQuery('(min-width: 1100px)')
const wide = useMediaQuery('(min-width: 860px)')
const medium = useMediaQuery('(min-width: 640px)')
const columns = computed(() => (huge.value ? 5 : wide.value ? 4 : medium.value ? 3 : 2))

const picked = computed(() => pickSkills(skills, state, t))
const sections = computed(() => layTable(picked.value, state.by, columns.value))

useFoil(root)

let moving: gsap.core.Timeline | undefined
let turning: gsap.core.Timeline | undefined
let gone = false
const ghosts = new Set<HTMLElement>()

const pieces = () => [...(table.value?.querySelectorAll<HTMLElement>('[data-flip-id]') ?? [])]
const onScreen = (box: DOMRect) => box.bottom > -80 && box.top < window.innerHeight + 80

function deckPoint(): { x: number; y: number } {
  const box = root.value!.querySelector('[data-deck]')!.getBoundingClientRect()
  // Phones do not show the pile: deal from the top of the table.
  if (!box.width) return { x: window.innerWidth / 2, y: table.value!.getBoundingClientRect().top }
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}

/** Offset that puts an element on the deck. */
function toDeck(box: DOMRect) {
  const deck = deckPoint()
  return { x: deck.x - box.left - box.width / 2, y: deck.y - box.top - box.height / 2, scale: 0.24 }
}

/** Deals cards from the deck to their places on the table. */
function dealIn(cards: HTMLElement[], delay = 0) {
  const visible = cards
    .map((card) => ({ card, box: card.getBoundingClientRect() }))
    .filter(({ card, box }) => card.classList.contains('finish') && onScreen(box))
  const pause = Math.min(0.022, 0.7 / Math.max(visible.length, 1))
  visible.forEach(({ card, box }, i) => {
    gsap.from(card, {
      ...toDeck(box),
      rotation: gsap.utils.random(-50, 50),
      duration: 0.62,
      delay: delay + i * pause,
      ease: 'power3.out',
      clearProps: 'transform',
    })
  })
}

/** Sends copies of removed cards back to the deck; the real ones are already gone. */
function sweep(cards: { copy: HTMLElement; box: DOMRect }[]) {
  cards.forEach(({ copy: card, box }, i) => {
    const copy = document.createElement('div')
    copy.append(card)
    Object.assign(copy.style, {
      containerType: 'inline-size',
      zIndex: '1',
      position: 'fixed',
      inset: `${box.top}px auto auto ${box.left}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
    })
    copy.inert = true
    copy.setAttribute('aria-hidden', 'true')
    root.value!.append(copy)
    ghosts.add(copy)
    gsap.to(copy, {
      ...toDeck(box),
      rotation: gsap.utils.random(-60, 60),
      duration: 0.42,
      delay: i * 0.007,
      ease: 'power2.in',
      onComplete: () => {
        copy.remove()
        ghosts.delete(copy)
      },
    })
  })
}

/** Changes the table and lets every card travel to its new place. */
async function rearrange(change: () => void, keep?: HTMLElement) {
  if (prefersStill() || !table.value) return change()
  const before = pieces().filter((piece) => piece !== keep)
  const leaving = new Map<string, { copy: HTMLElement; box: DOMRect }>()
  for (const piece of before) {
    const box = piece.getBoundingClientRect()
    if (!piece.classList.contains('finish') || !onScreen(box)) continue
    leaving.set(piece.dataset.flipId!, { copy: piece.cloneNode(true) as HTMLElement, box })
  }
  const from = Flip.getState(before)
  moving?.kill()
  if (before.length) {
    gsap.killTweensOf(before)
    gsap.set(before, { clearProps: 'transform,opacity' })
  }
  const known = new Set(before.map((piece) => piece.dataset.flipId))

  change()
  await nextTick()
  if (gone) return

  const after = pieces().filter((piece) => piece !== keep)
  after.forEach((piece) => leaving.delete(piece.dataset.flipId!))
  dealIn(after.filter((piece) => !known.has(piece.dataset.flipId)), 0.08)
  sweep([...leaving.values()])
  const staying = after.filter((piece) => known.has(piece.dataset.flipId))
  if (!staying.length) return
  moving = Flip.from(from, {
    targets: staying,
    duration: keep ? 0.42 : 0.6,
    ease: keep ? 'power3.out' : 'power3.inOut',
    stagger: keep ? 0 : { amount: 0.16 },
    simple: true,
    onComplete: () => gsap.set(after, { clearProps: 'transform' }),
  }) as gsap.core.Timeline
}

function update(patch: Partial<DeckState>) {
  void rearrange(() => {
    turned.value = null
    Object.assign(state, patch)
  })
}

/** Clears the filters: collects every card on the deck and deals again. */
async function dealAgain() {
  turned.value = null
  const cards = pieces().filter((piece) => piece.classList.contains('finish'))
  if (!prefersStill()) {
    moving?.kill()
    gsap.killTweensOf(cards)
    gsap.set(cards, { clearProps: 'transform' })
    const near = cards.map((card) => ({ card, box: card.getBoundingClientRect() })).filter(({ box }) => onScreen(box))
    await Promise.all(
      near.map(({ card, box }, i) =>
        gsap.to(card, { ...toDeck(box), rotation: gsap.utils.random(-30, 30), duration: 0.3, delay: i * 0.004, ease: 'power2.in' }),
      ),
    )
    if (gone) return
    gsap.set(cards, { clearProps: 'transform' })
  }
  Object.assign(state, everything())
  await nextTick()
  if (!prefersStill() && !gone) dealIn(pieces())
}

/** Turns one card at a time; the cards below it make room. */
function turn(name: string) {
  const next = turned.value === name ? null : name
  if (prefersStill()) {
    turned.value = next
    return
  }
  if (turning?.isActive()) return
  const card = pieces().find((piece) => piece.dataset.flipId === name)!
  lifted.value = name
  turning = gsap
    .timeline({ onComplete: () => (lifted.value = null) })
    .set(card, { transformPerspective: 900 })
    .to(card, { rotationY: 90, y: -16, scale: 1.05, duration: 0.18, ease: 'power2.in' })
    .add(() => {
      void rearrange(() => (turned.value = next), card).then(() => {
        const box = card.getBoundingClientRect()
        const slot = card.parentElement!
        if (next && box.bottom > window.innerHeight) slot.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      })
    })
    .fromTo(
      card,
      { rotationY: -90 },
      { rotationY: 0, y: 0, scale: 1, duration: 0.42, ease: 'power3.out', clearProps: 'transform', immediateRender: false },
      '+=0.02',
    )
}

onMounted(() => {
  if (!prefersStill()) dealIn(pieces(), 0.25)
})

onBeforeUnmount(() => {
  gone = true
  moving?.kill()
  turning?.kill()
  gsap.killTweensOf([...pieces(), ...ghosts])
  ghosts.forEach((ghost) => ghost.remove())
})
</script>

<template>
  <div ref="root" class="container page" @keydown.esc="turned && turn(turned)">
    <header class="intro">
      <div>
        <h1>{{ t('skills.title') }}</h1>
        <p>{{ t('skillsPage.lede', { count: skills.length }) }}</p>
      </div>
      <LevelLegend :selected="state.level" @select="update({ level: $event })" />
    </header>

    <DeckControls :state="state" :count="picked.length" @change="update" @deal="dealAgain" />

    <div
      ref="table"
      class="table"
      :class="state.by === 'suit' && sections.length > 1 ? 'table--suits' : 'table--wide'"
      :style="{ '--columns': columns }"
    >
      <section v-for="section in sections" :key="`${state.by}-${section.key}`" class="section">
        <h2 class="section__title" :data-flip-id="`title-${section.key}`">
          <SuitMark
            v-if="section.suit"
            :suit="section.suit"
            class="section__mark"
            :style="{ color: suits[section.suit].hue }"
          />
          <LevelGem v-if="section.level" :level="section.level" class="section__mark" />
          <span>{{
            section.suit
              ? t(`skills.group.${section.suit}`)
              : section.level
                ? t(`skills.level.${section.level}`)
                : t('skillsPage.by.name')
          }}</span>
        </h2>
        <p v-if="section.level" class="section__help">{{ t(`skills.levelHelp.${section.level}`) }}</p>
        <div class="piles">
          <ul v-for="(pile, i) in section.piles" :key="i" class="pile">
            <li
              v-for="skill in pile"
              :key="skill.name"
              class="slot"
              :class="{ 'slot--open': turned === skill.name, 'slot--lifted': lifted === skill.name }"
            >
              <SkillCard :skill="skill" :turned="turned === skill.name" @turn="turn(skill.name)" />
            </li>
          </ul>
        </div>
      </section>

      <div v-if="!picked.length" class="empty">
        <p>{{ t('skillsPage.empty') }}</p>
        <button type="button" class="button" @click="dealAgain">{{ t('projects.clearFilters') }}</button>
      </div>
    </div>

    <LearningSketches />
  </div>
</template>

<style scoped>
.page {
  --edge: 46px;
  /* Tilted cards may stick out a little; the page must not scroll for it. */
  overflow-x: clip;
}

.intro {
  display: grid;
  gap: var(--space-6);
  padding-block: var(--space-5) var(--space-5);
}

.intro h1 {
  font-size: clamp(2.8rem, 1.8rem + 3.8vw, 5rem);
  font-weight: 820;
  font-stretch: 122%;
  letter-spacing: -0.03em;
  line-height: 0.92;
}

.intro p {
  max-width: 30rem;
  margin-top: var(--space-5);
  font-size: var(--text-lg);
  line-height: 1.5;
  color: var(--text-soft);
}

.table {
  display: grid;
  gap: var(--space-7) var(--gap);
  --gap: 10px;
  min-height: 60vh;
  align-content: start;
  margin-top: var(--space-6);
}

.table--suits {
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
}

.section__title {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 2.5em;
  margin-bottom: 10px;
  font-size: 1rem;
  line-height: 1.1;
}

.section__mark {
  flex: none;
  font-size: 20px;
}

.table--wide .section__title {
  min-height: 0;
  font-size: var(--text-2xl);
  font-stretch: 118%;
}

.section__help {
  margin: -4px 0 var(--space-4);
  color: var(--text-soft);
}

.piles {
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  align-items: start;
  gap: var(--space-5) var(--gap);
}

.table--suits .piles {
  display: block;
}

/* Every card shows its top edge; the last one lies free. */
.slot {
  position: relative;
  height: var(--edge);
  container-type: inline-size;
}

.slot:last-child,
.slot--open {
  height: auto;
}

.slot--open:not(:last-child) {
  padding-bottom: 8px;
}

.slot--lifted {
  z-index: 3;
}

.empty .button {
  background: var(--surface);
  cursor: pointer;
}

.empty {
  display: grid;
  grid-column: 1 / -1;
  justify-items: start;
  gap: var(--space-4);
  padding-block: var(--space-7);
  font-size: var(--text-xl);
}

@media (min-width: 640px) {
  .table {
    --gap: 16px;
  }
}

@media (min-width: 1000px) {
  .intro {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--space-7);
  }
}
</style>
