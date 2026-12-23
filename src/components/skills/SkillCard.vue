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
  /* A little taller than the slot, so the next card lies on top of it. */
  min-height: calc(var(--edge) + 12px);
  /* `translate` is free for hovering; GSAP moves the card with `transform`. */
  transition: translate 260ms var(--ease-out);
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
    font-stretch: 88%;
  }

  .card__pip {
    font-size: 15px;
  }
}

@media (hover: hover) {
  .card:not(.card--turned):hover {
    translate: 0 -6px;
  }
}
</style>
