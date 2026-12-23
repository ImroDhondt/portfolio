<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { findProject } from '@/data/projects'
import type { Skill } from '@/types/content'
import LevelGem from './LevelGem.vue'
import SuitMark from './SuitMark.vue'
import { suits } from './suits'

/**
 * One skill as a card. The name sits in the top edge, so it stays readable
 * when other cards lie on top. The turned side holds the evidence.
 */
defineProps<{ skill: Skill; turned: boolean }>()
defineEmits<{ turn: [] }>()

const { t } = useI18n()
const { text, routeTo } = useLocale()
const base = import.meta.env.BASE_URL
</script>

<template>
  <article
    class="card finish"
    :class="[`finish--${skill.level}`, { 'card--turned': turned }]"
    :style="{ '--hue': suits[skill.group].hue }"
    :data-flip-id="skill.name"
    :data-foil="skill.level === 'primary' ? '' : undefined"
  >
    <button type="button" class="card__face" :aria-expanded="turned" @click="$emit('turn')">
      <span class="card__edge">
        <LevelGem :level="skill.level" class="card__gem" />
        <span class="card__name">
          {{ skill.name }}<span v-if="skill.caveat" class="card__star" aria-hidden="true">*</span>
        </span>
        <SuitMark :suit="skill.group" class="card__pip" />
        <span class="visually-hidden">
          , {{ t(`skills.group.${skill.group}`) }}, {{ t(`skills.level.${skill.level}`) }}
        </span>
      </span>
    </button>

    <!-- The button is only the top edge: the rest may lie under other cards. -->
    <div v-if="!turned" class="card__front" aria-hidden="true" @click="$emit('turn')">
      <span class="card__window">
        <SuitMark :suit="skill.group" class="card__echo card__echo--left" />
        <SuitMark :suit="skill.group" class="card__echo card__echo--right" />
        <SuitMark
          :suit="skill.group"
          :cut="skill.level !== 'learning'"
          :sketch="skill.level === 'learning'"
          class="card__emblem"
        />
      </span>
      <span class="card__plate">
        <span>{{ t(`skills.level.${skill.level}`) }}</span>
        <span class="card__count">{{ t('skillsPage.projects', skill.evidence.length) }}</span>
      </span>
    </div>

    <div v-if="turned" class="card__back">
      <p class="card__level">{{ t(`skills.level.${skill.level}`) }}</p>
      <p v-if="skill.caveat" class="card__caveat">{{ text(skill.caveat) }}</p>
      <template v-if="skill.evidence.length">
        <p class="card__label">{{ t('skillsPage.playedIn') }}</p>
        <ul class="card__links">
          <li v-for="slug in skill.evidence" :key="slug">
            <RouterLink class="card__link" :to="routeTo('project', { slug })">
              <img :src="`${base}art/${slug}/small.webp`" alt="" width="34" height="44" />
              <span>{{ findProject(slug)?.title ?? slug }}</span>
            </RouterLink>
          </li>
        </ul>
      </template>
      <p v-else class="card__label">{{ t('skills.noEvidence') }}</p>
    </div>
  </article>
</template>

<style src="./card-finish.css"></style>
<style scoped>
.card {
  display: flex;
  flex-direction: column;
  width: 100%;
  aspect-ratio: 5 / 7;
  /* `translate` is free for hovering; GSAP moves the card with `transform`. */
  transition: translate 260ms var(--ease-out);
}

.card--turned {
  aspect-ratio: auto;
  min-height: 140cqw;
}

.card__face {
  display: block;
  flex: none;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: inherit;
  background: none;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.card__face:focus-visible {
  outline: 3px solid var(--cyan-bright);
  outline-offset: -4px;
  border-radius: inherit;
}

.card__edge {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  height: var(--edge);
  padding-inline: 11px;
}

.card__name {
  flex: 1;
  min-width: 0;
  font-size: 0.875rem;
  font-weight: 680;
  font-stretch: 104%;
  line-height: 1.12;
  letter-spacing: -0.012em;
  overflow-wrap: break-word;
}

.card__star {
  margin-left: 1px;
}

.finish--primary .card__face:focus-visible {
  outline-color: var(--ink);
}

.card__gem {
  font-size: 11px;
  color: var(--ink-soft);
}

.card__pip {
  flex: none;
  font-size: 17px;
  color: var(--hue);
}

.finish--primary .card__pip {
  color: var(--ink);
}

.finish--familiar .card__pip,
.finish--learning .card__pip {
  color: color-mix(in oklab, var(--hue) 65%, #0a2226);
}

.card__front {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 0 9px;
  cursor: pointer;
}

.card__window {
  position: relative;
  display: grid;
  flex: 1;
  place-items: center;
  overflow: hidden;
  border: 2px solid var(--hue);
  border-radius: 9px;
  color: var(--hue);
  background:
    radial-gradient(circle at 50% 46%, color-mix(in oklab, var(--hue) 46%, transparent), transparent 62%),
    repeating-conic-gradient(
      from 4deg at 50% 46%,
      color-mix(in oklab, var(--hue) 15%, transparent) 0 8deg,
      transparent 8deg 18deg
    ),
    linear-gradient(color-mix(in oklab, var(--hue) 34%, #06181b), color-mix(in oklab, var(--hue) 10%, #06181b));
}

.finish--primary .card__window {
  border-color: #05191c;
}

.card__emblem {
  font-size: 47cqw;
}

.card__echo {
  position: absolute;
  font-size: 62cqw;
  opacity: 0.1;
}

.card__echo--left {
  left: -28%;
  bottom: -18%;
  rotate: 14deg;
}

.card__echo--right {
  right: -30%;
  top: -16%;
  rotate: 14deg;
}

.finish--familiar .card__window {
  border-color: #29545b;
  background: color-mix(in oklab, var(--hue) 9%, #081c20);
}

.finish--familiar .card__emblem {
  opacity: 0.75;
}

.finish--learning .card__window {
  border: 1.5px dashed #8f8a72;
  color: #f3e7c4;
  background:
    linear-gradient(90deg, transparent calc(50% - 0.5px), #cbbf9d40 0 calc(50% + 0.5px), transparent 0),
    linear-gradient(transparent calc(50% - 0.5px), #cbbf9d40 0 calc(50% + 0.5px), transparent 0);
}

.finish--learning .card__echo {
  display: none;
}

.card__plate {
  display: grid;
  gap: 1px;
  padding: 8px 4px 11px;
  font-size: 0.8125rem;
  font-weight: 650;
  line-height: 1.25;
}

.card__count {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--ink-soft);
}

.card__back {
  flex: 1;
  margin: 0 6px 6px;
  padding: 12px 10px 8px;
  border-radius: 8px;
  color: var(--text);
  background:
    radial-gradient(ellipse at 50% 0, color-mix(in oklab, var(--hue) 26%, transparent), transparent 70%), #071c20;
}

.card__level {
  font-size: 0.875rem;
  font-weight: 650;
  color: var(--hue);
}

.card__caveat {
  margin-top: 6px;
  font-size: 0.8125rem;
  line-height: 1.45;
  color: var(--text-soft);
}

.card__label {
  margin-top: 10px;
  font-size: 0.8125rem;
  color: var(--muted);
}

.card__link {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 52px;
  padding: 4px 0;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.2;
  color: var(--text);
  text-decoration: none;
}

.card__link:hover {
  color: var(--cyan-bright);
}

.card__link img {
  flex: none;
  width: 34px;
  height: 44px;
  object-fit: cover;
  border-radius: 5px;
  box-shadow: 0 0 0 1.5px var(--hue);
}

@media (max-width: 639px) {
  .card__edge {
    gap: 6px;
    padding-inline: 9px;
  }

  .card__name {
    font-size: 0.8125rem;
    font-stretch: 98%;
  }

  .card__pip {
    font-size: 15px;
  }
}

@media (hover: hover) {
  .card:not(.card--turned):hover {
    translate: 0 -9px;
  }
}
</style>
