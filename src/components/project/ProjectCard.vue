<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { archiveEntry } from '@/data/archive'
import { artUrl, subjectX } from '@/components/gallery/focus'
import type { Project } from '@/types/content'

/**
 * One card of the gallery. Folded it is a tall slice of its artwork with the
 * title along the side; open it shows the whole scene, and the subject leans
 * out over the top of the frame.
 */
const props = defineProps<{
  project: Project
  open: boolean
  /** Places to the left (negative) or right of the open card. */
  distance: number
  eager?: boolean
}>()

const { t } = useI18n()
const { text, routeTo } = useLocale()
const entry = computed(() => archiveEntry(props.project.slug))

const made = computed(() => {
  const team = props.project.team
  return team ? `${t('ownership.team')}, ${team.label}` : t('ownership.solo')
})
</script>

<template>
  <article
    class="card"
    :class="{ 'card--open': open }"
    :style="{
      '--hue': entry.hue,
      '--focus': subjectX(project.slug),
      '--tilt': Math.max(-5, Math.min(5, distance * 0.7)),
      '--drop': Math.abs(distance) ** 1.4,
    }"
  >
    <div class="card__window">
      <img
        class="card__art"
        :src="artUrl(project.slug, 'wide')"
        alt=""
        width="1600"
        height="900"
        :loading="eager ? 'eager' : 'lazy'"
        decoding="async"
      />
    </div>
    <div class="card__frame" aria-hidden="true"></div>
    <div class="card__pop" aria-hidden="true">
      <img
        class="card__art card__art--hero"
        :src="artUrl(project.slug, 'wide-hero')"
        alt=""
        width="1600"
        height="900"
        :loading="eager ? 'eager' : 'lazy'"
        decoding="async"
      />
    </div>
    <div class="card__shade" aria-hidden="true"></div>

    <p class="card__spine" aria-hidden="true">{{ project.title }}</p>

    <div class="card__body">
      <p class="card__kind">{{ text(entry.kind) }}</p>
      <h2 :id="`card-${project.slug}`" class="card__title">{{ project.title }}</h2>
      <p class="card__tagline">{{ text(project.tagline) }}</p>
      <dl class="card__facts">
        <div>
          <dt>{{ t('status.label') }}</dt>
          <dd>{{ t(`status.${project.status}`) }}</dd>
        </div>
        <div>
          <dt>{{ t('projectsPage.how') }}</dt>
          <dd>{{ made }}</dd>
        </div>
        <div class="card__stack">
          <dt>{{ t('projects.stack') }}</dt>
          <dd>{{ project.primaryTech.join(', ') }}</dd>
        </div>
      </dl>
      <span class="card__cta" aria-hidden="true">
        {{ t('projectsPage.open') }}
        <span class="card__arrow">→</span>
      </span>
    </div>

    <RouterLink
      class="card__link"
      :to="routeTo('project', { slug: project.slug })"
      :aria-labelledby="`card-${project.slug}`"
    />
  </article>
</template>

<style scoped>
.card {
  --edge: 8px;
  --corner: 22px;
  --move: 720ms var(--ease-out);
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: var(--corner);
  background: linear-gradient(160deg, #1d535a, #0b2c31 30%, #08262a);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.16) inset,
    0 26px 50px -18px rgba(1, 10, 12, 0.85);
}

.card__window {
  position: absolute;
  inset: var(--edge);
  overflow: hidden;
  border-radius: calc(var(--corner) - var(--edge));
  background-color: color-mix(in srgb, var(--hue) 16%, #041214);
}

/* The accent trim around the window, like on the cards in the hand. */
.card__frame {
  position: absolute;
  inset: calc(var(--edge) - 1px);
  border: 1.5px solid color-mix(in srgb, var(--hue) 65%, transparent);
  border-radius: calc(var(--corner) - var(--edge) + 1px);
  transition: border-color 260ms ease;
  pointer-events: none;
}

.card__pop {
  position: absolute;
  inset: 0;
  pointer-events: none;
  clip-path: inset(var(--edge) calc(var(--edge) + 1px) calc(var(--edge) + 1px) round 13px);
  transition: clip-path var(--move);
}

/* --art-* are set by the gallery; the picture itself never rescales. */
.card__art {
  position: absolute;
  bottom: var(--art-bottom, 0px);
  left: 0;
  width: var(--art-w);
  max-width: none;
  height: auto;
  transform: translateX(var(--art-x));
  translate: calc(var(--px, 0) * -9px) calc(var(--py, 0) * -5px);
  transition: transform var(--move);
}

.card__window .card__art {
  margin: 0 0 calc(-1 * var(--edge)) calc(-1 * var(--edge));
}

.card__art--hero {
  transform-origin: calc(var(--focus) * 100%) 100%;
  translate: calc(var(--px, 0) * 12px) calc(var(--py, 0) * 5px);
}

.card__shade {
  position: absolute;
  inset: var(--edge);
  border-radius: calc(var(--corner) - var(--edge));
  pointer-events: none;
}

.card__shade::before,
.card__shade::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  transition: opacity var(--move);
}

/* Folded: a dark foot below the title on the spine. */
.card__shade::before {
  background: linear-gradient(0deg, rgba(3, 17, 20, 0.94), rgba(3, 17, 20, 0.64) 42%, rgba(3, 17, 20, 0.22) 88%);
}

/* Open: the text side is dark, the subject stays clear. */
.card__shade::after {
  opacity: 0;
  /* Fades out at the top, where the subject crosses the frame. */
  mask-image: linear-gradient(transparent 4%, #000 42%);
  background:
    linear-gradient(0deg, rgba(3, 17, 20, 0.88), rgba(3, 17, 20, 0.4) 34%, transparent 62%),
    linear-gradient(90deg, rgba(3, 17, 20, 0.9), rgba(3, 17, 20, 0.8) 44%, transparent 76%);
}

.card__spine {
  position: absolute;
  left: 50%;
  bottom: 30px;
  max-width: none;
  writing-mode: vertical-rl;
  transform: translateX(-50%) rotate(180deg);
  white-space: nowrap;
  font-size: clamp(1.15rem, 4cqh, 1.6rem);
  font-weight: 700;
  font-stretch: 112%;
  line-height: 1;
  letter-spacing: -0.015em;
  color: #fff;
  transition: opacity 260ms ease;
}

.card__body {
  position: absolute;
  bottom: calc(var(--edge) + 26px);
  left: calc(var(--edge) + 28px);
  display: grid;
  gap: var(--space-3);
  pointer-events: none;
}

.card__kind {
  font-weight: 650;
  color: var(--hue);
}

.card__title {
  font-size: var(--title-size, 3rem);
  font-weight: 820;
  font-stretch: 122%;
  line-height: 0.94;
  letter-spacing: -0.035em;
  color: #fff;
  text-shadow: 0 2px 22px rgba(3, 17, 20, 0.6);
  text-wrap: balance;
}

/* The whole card is one link. */
.card__link {
  position: absolute;
  inset: 0;
  border-radius: var(--corner);
}

.card__link:focus-visible {
  outline: 3px solid var(--cyan-bright);
  outline-offset: 4px;
  border-radius: var(--corner);
}

.card__tagline {
  max-width: 34ch;
  font-size: var(--text-lg);
  line-height: 1.45;
  color: var(--text);
}

.card__facts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-5);
  font-size: var(--text-sm);
  line-height: 1.4;
}

.card__facts dt {
  color: var(--text-soft);
}

.card__facts dd {
  margin: 0;
  font-weight: 650;
  color: #fff;
}

.card__stack {
  flex-basis: 100%;
}

.card__cta {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: var(--space-2);
  min-height: 46px;
  margin-top: var(--space-2);
  padding-inline: var(--space-5);
  border-radius: var(--radius-sm);
  background-color: var(--cyan);
  color: #04171a;
  font-weight: 700;
}

.card__arrow {
  transition: transform 300ms var(--ease-out);
}

.card:hover .card__arrow {
  transform: translateX(5px);
}

/* Desktop: a fanned row, one card open ------------------------------- */

.gallery--fan .card {
  transform: translateY(calc(var(--drop) * 3px)) rotate(calc(var(--tilt) * 1deg));
  transform-origin: 50% 110%;
  transition: transform var(--move);
}


/* On a very wide card the picture ends before the card does. */
.gallery--fan .card__art {
  mask-image: linear-gradient(90deg, transparent, #000 20%);
}

.gallery--fan .card__body {
  width: min(var(--open) - 76px, 620px);
  opacity: 0;
  transform: translateY(24px);
  /* Folded, the spine carries the title; the link itself stays reachable. */
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.gallery--fan .card--open .card__body {
  opacity: 1;
  transform: none;
  transition:
    opacity 420ms ease 200ms,
    transform 620ms var(--ease-out) 160ms;
}

.gallery--fan .card--open .card__spine {
  opacity: 0;
}

.gallery--fan .card:not(.card--open):hover .card__frame {
  border-color: var(--hue);
}

.card--open .card__shade::before {
  opacity: 0;
}

.gallery--fan .card--open .card__shade::after {
  opacity: 1;
}

.card--open .card__pop {
  clip-path: inset(-120px calc(var(--edge) + 1px) calc(var(--edge) + 1px) round 0 0 13px 13px);
}

.card--open .card__art--hero {
  transform: translateX(var(--art-x)) scale(1.08);
}

/* Phones and tablets: a pile of full cards --------------------------- */

.gallery--full .card__spine {
  display: none;
}


.gallery--full .card__body {
  isolation: isolate;
  right: calc(var(--edge) + 16px);
  bottom: calc(var(--edge) + 16px);
  left: calc(var(--edge) + 16px);
  gap: var(--space-2);
}

.gallery--full .card__shade::before {
  opacity: 0;
}

.gallery--full .card__shade::after {
  opacity: 0;
}

/* The shade belongs to the text, so it reaches above the first line. */
.gallery--full .card__body::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: -5rem -16px -16px;
  border-radius: 0 0 13px 13px;
  background: linear-gradient(0deg, #06191c calc(100% - 9.5rem), rgba(5, 22, 25, 0.86) calc(100% - 5rem), transparent);
}

.gallery--full .card__tagline {
  font-size: var(--text-base);
}

@media (max-width: 519px) {
  .gallery--full .card__cta {
    justify-self: stretch;
    justify-content: center;
  }
}
</style>
