<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { skills } from '@/data/skills'
import { SKILL_LEVELS, type SkillLevel } from '@/types/content'
import LevelGem from './LevelGem.vue'

/** One sample card per finish: it explains the level and filters by it. */
defineProps<{ selected: SkillLevel | null }>()
defineEmits<{ select: [level: SkillLevel | null] }>()

const { t } = useI18n()
const count = (level: SkillLevel) => skills.filter((skill) => skill.level === level).length
</script>

<template>
  <div class="legend" role="group" :aria-label="t('skillsPage.legendLabel')">
    <button
      v-for="(level, i) in SKILL_LEVELS"
      :key="level"
      type="button"
      class="sample finish"
      :class="`finish--${level}`"
      :style="{ '--tilt': `${(i - 1.5) * 2}deg`, '--drop': `${Math.abs(i - 1.5) ** 2 * 4}px` }"
      :data-foil="level === 'primary' ? '' : undefined"
      :aria-pressed="selected === level"
      @click="$emit('select', selected === level ? null : level)"
    >
      <LevelGem :level="level" class="sample__gem" />
      <span class="sample__count">{{ count(level) }}</span>
      <span class="sample__name">{{ t(`skills.level.${level}`) }}</span>
      <span class="sample__help">{{ t(`skills.levelHelp.${level}`) }}</span>
    </button>
  </div>
</template>

<style src="./card-finish.css"></style>
<style scoped>
.legend {
  display: grid;
  gap: var(--space-2);
}

.sample {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  column-gap: 10px;
  padding: 10px 14px 12px;
  border: 0;
  text-align: left;
  cursor: pointer;
  transition:
    translate 320ms var(--ease-out),
    rotate 320ms var(--ease-out);
}

.sample__gem {
  font-size: 15px;
}

.sample__count {
  grid-column: 3;
  grid-row: 1;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.sample__name {
  grid-column: 2;
  grid-row: 1;
  font-weight: 680;
  font-stretch: 106%;
  line-height: 1.15;
  letter-spacing: -0.015em;
}

.sample__help {
  grid-column: 2 / -1;
  font-size: 0.8125rem;
  line-height: 1.35;
  color: var(--ink-soft);
}

.sample[aria-pressed='true'] {
  outline: 3px solid var(--cyan-bright);
  outline-offset: 3px;
}

@media (min-width: 720px) {
  .legend {
    grid-template-columns: repeat(4, minmax(0, 9.75rem));
    gap: 0;
    padding-block: var(--space-3) var(--space-5);
  }

  .sample {
    grid-template-rows: auto 1fr auto auto;
    aspect-ratio: 5 / 7;
    margin-inline: -3px;
    padding: 16px 15px;
    row-gap: 6px;
    rotate: var(--tilt);
    translate: 0 var(--drop);
  }

  .sample__gem {
    font-size: 44px;
  }

  .sample__count {
    font-size: var(--text-2xl);
    font-stretch: 118%;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.03em;
  }

  .sample__name,
  .sample__help {
    grid-column: 1 / -1;
  }

  .sample__name {
    grid-row: 3;
    padding-right: 1rem;
    font-size: var(--text-lg);
  }

  .sample__help {
    grid-row: 4;
    min-height: 4.05em;
  }

  .sample[aria-pressed='true'] {
    translate: 0 calc(var(--drop) - 14px);
    rotate: 0deg;
  }
}

@media (min-width: 720px) and (hover: hover) {
  .sample:hover {
    translate: 0 calc(var(--drop) - 14px);
    rotate: 0deg;
  }
}
</style>
