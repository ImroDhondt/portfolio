<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { projects } from '@/data/projects'
import { archiveEntry } from '@/data/archive'
import { skills } from '@/data/skills'
import { SKILL_GROUPS } from '@/types/content'
import { ARRANGEMENTS, type DeckState } from './deck'
import SuitMark from './SuitMark.vue'
import { suits } from './suits'

/** Search, arrangement and the two filter rows. The view owns the state. */
const props = defineProps<{ state: DeckState; count: number }>()
const emit = defineEmits<{ change: [patch: Partial<DeckState>]; deal: [] }>()

const { t } = useI18n()
const base = import.meta.env.BASE_URL
const played = computed(() =>
  projects.filter((project) => skills.some((skill) => skill.evidence.includes(project.slug))),
)

const filtered = computed(() => {
  const { suit, level, project, query } = props.state
  return Boolean(suit || level || project || query)
})
/** Suits and projects stay folded until someone asks for them. */
const open = ref(false)

function toggle(key: 'suit' | 'project', value: string) {
  emit('change', { [key]: props.state[key] === value ? null : value })
}
</script>

<template>
  <div class="controls">
    <div class="controls__top">
      <span class="deck" aria-hidden="true" data-deck>
        <span v-for="i in 4" :key="i" class="deck__card"></span>
      </span>

      <div class="search">
        <label class="search__label" for="skill-search">{{ t('skillsPage.search') }}</label>
        <div class="search__box">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m12.8 12.8 4.4 4.4" />
          </svg>
          <input
            id="skill-search"
            type="search"
            autocomplete="off"
            spellcheck="false"
            :placeholder="t('skillsPage.searchHint')"
            :value="state.query"
            @input="emit('change', { query: ($event.target as HTMLInputElement).value })"
          />
        </div>
      </div>

      <div class="arrange" role="group" :aria-label="t('skillsPage.arrange')">
        <span class="arrange__label" aria-hidden="true">{{ t('skillsPage.arrange') }}</span>
        <div class="arrange__options">
          <button
            v-for="item in ARRANGEMENTS"
            :key="item"
            type="button"
            :aria-pressed="state.by === item"
            @click="emit('change', { by: item })"
          >
            {{ t(`skillsPage.by.${item}`) }}
          </button>
        </div>
      </div>

      <button type="button" class="button more" :aria-expanded="open" aria-controls="skill-filters" @click="open = !open">
        {{ t('skillsPage.moreFilters') }}
        <svg class="more__sign" viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1.5 5 5 5-5" /></svg>
      </button>
    </div>

    <div v-show="open" id="skill-filters" class="filters">
      <div class="suits" role="group" :aria-label="t('skillsPage.suitsLabel')">
        <button
          v-for="suit in SKILL_GROUPS"
          :key="suit"
          type="button"
          class="suit"
          :style="{ '--hue': suits[suit].hue }"
          :aria-pressed="state.suit === suit"
          @click="toggle('suit', suit)"
        >
          <SuitMark :suit="suit" cut class="suit__mark" />
          <span>{{ t(`skillsPage.suit.${suit}`) }}</span>
        </button>
      </div>

      <div class="projects" role="group" :aria-label="t('skillsPage.projectsLabel')">
        <button
          v-for="project in played"
          :key="project.slug"
          type="button"
          class="project"
          :style="{ '--hue': archiveEntry(project.slug).hue }"
          :aria-pressed="state.project === project.slug"
          @click="toggle('project', project.slug)"
        >
          <img :src="`${base}art/${project.slug}/small.webp`" alt="" width="32" height="42" />
          <span>{{ project.title }}</span>
        </button>
      </div>
    </div>

    <p class="controls__status">
      <strong aria-live="polite">{{ t('skillsPage.onTable', count) }}</strong>
      <button v-if="filtered" type="button" class="clear" @click="emit('deal')">{{ t('projects.clearFilters') }}</button>
      <span>{{ t('skillsPage.caveatNote') }}</span>
    </p>
  </div>
</template>

<style scoped>
.controls {
  display: grid;
  gap: var(--space-5);
}

.controls__top {
  display: grid;
  gap: var(--space-4);
}

/* The rest of the deck. Cards are dealt from here and swept back to it. */
.deck {
  position: relative;
  display: none;
  flex: none;
  width: 38px;
  height: 52px;
  margin-inline: 4px;
}

.deck__card {
  position: absolute;
  inset: 0;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background:
    radial-gradient(circle at center, var(--cyan) 0 3px, transparent 3.5px),
    #12424a;
  box-shadow: inset 0 0 0 3px #0d3238;
}

.deck__card:nth-child(1) { transform: translate(-2px, 3px) rotate(-6deg); }
.deck__card:nth-child(2) { transform: translate(1px, 1px) rotate(3deg); }
.deck__card:nth-child(3) { transform: rotate(-2deg); }
.deck__card:nth-child(4) { transform: translate(1px, -2px) rotate(1deg); }

.more {
  background-color: var(--surface);
  cursor: pointer;
}

.more__sign {
  width: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: rotate 260ms var(--ease-out);
}

.more[aria-expanded='true'] .more__sign {
  rotate: 180deg;
}

.filters {
  display: grid;
  gap: var(--space-5);
}

.clear {
  min-height: 44px;
  margin-block: -11px;
  padding: 0;
  border: 0;
  background: none;
  font-weight: 650;
  color: var(--cyan);
  text-decoration: underline;
  text-underline-offset: 0.25em;
  cursor: pointer;
}

.search__label,
.arrange__label {
  display: block;
  margin-bottom: 6px;
  font-size: var(--text-sm);
  font-weight: 550;
  color: var(--text-soft);
}

.search__box {
  position: relative;
}

.search__box svg {
  position: absolute;
  left: 15px;
  top: 14px;
  width: 20px;
  height: 20px;
  fill: none;
  stroke: var(--muted);
  stroke-width: 2;
  stroke-linecap: round;
  pointer-events: none;
}

.search input {
  width: 100%;
  height: 48px;
  padding: 0 14px 0 46px;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  background: #041215;
  box-shadow: inset 0 3px 8px rgb(0 0 0 / 0.45);
}

.search input::placeholder {
  color: var(--muted);
}

.arrange__options {
  display: flex;
  padding: 3px;
  border-radius: 12px;
  background: #041215;
  box-shadow:
    inset 0 3px 8px rgb(0 0 0 / 0.45),
    0 0 0 1px var(--border-strong);
}

.arrange__options button {
  flex: 1;
  min-height: 44px;
  padding: 0 var(--space-4);
  border: 0;
  border-radius: 9px;
  background: none;
  font-size: var(--text-sm);
  font-weight: 650;
  color: var(--text-soft);
  white-space: nowrap;
  cursor: pointer;
}

.arrange__options button:hover {
  color: var(--text);
}

.arrange__options button[aria-pressed='true'] {
  background: linear-gradient(#2b6068, #174249);
  box-shadow: inset 0 1px 0 rgb(214 255 248 / 0.38);
  color: var(--text);
}

.suits {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--space-2) 0;
}

.suit {
  display: grid;
  justify-items: center;
  gap: 7px;
  min-height: 64px;
  padding: 8px 0;
  border: 0;
  border-radius: 12px;
  background: none;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-soft);
  cursor: pointer;
}

.suit__mark {
  font-size: 24px;
  color: var(--muted);
  transition: color 200ms ease;
}

.suit[aria-pressed='true'] .suit__mark {
  color: var(--hue);
}

.suit[aria-pressed='true'] {
  background: color-mix(in oklab, var(--hue) 20%, transparent);
  box-shadow: inset 0 0 0 1.5px var(--hue);
  color: var(--text);
}

.projects {
  display: flex;
  gap: var(--space-2);
  margin-inline: calc(-1 * var(--space-4));
  padding: 3px var(--space-4) 8px;
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--border-strong) transparent;
}

.project {
  display: flex;
  flex: none;
  align-items: center;
  gap: 9px;
  max-width: 190px;
  min-height: 50px;
  padding: 4px 12px 4px 4px;
  border: 0;
  border-radius: 9px;
  background: #0a2529;
  box-shadow: inset 0 0 0 1px var(--border);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.15;
  text-align: left;
  color: var(--text-soft);
  cursor: pointer;
}

.project img {
  flex: none;
  width: 32px;
  height: 42px;
  object-fit: cover;
  border-radius: 6px;
}

.project[aria-pressed='true'] {
  background: color-mix(in oklab, var(--hue) 38%, #0a2529);
  box-shadow: inset 0 0 0 2px var(--hue);
  color: var(--text);
}

.controls__status {
  display: flex;
  flex-wrap: wrap;
  gap: 2px var(--space-4);
  max-width: none;
  font-size: var(--text-sm);
  color: var(--muted);
}

.controls__status strong {
  font-weight: 650;
  color: var(--text);
}

@media (hover: hover) {
  .suit:hover {
    color: var(--text);
  }

  .suit:hover .suit__mark {
    color: var(--hue);
  }

  .project:hover {
    color: var(--text);
    box-shadow: inset 0 0 0 1px var(--hue);
  }
}

@media (min-width: 820px) {
  .controls__top {
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    align-items: end;
    gap: var(--space-5);
  }

  .suits {
    grid-template-columns: repeat(10, minmax(0, 1fr));
  }

  .suit {
    font-size: 0.8125rem;
  }

  .suit__mark {
    font-size: 28px;
  }

  .deck {
    display: block;
  }

  .more {
    min-height: 50px;
  }
}

@media (min-width: 1180px) {
  .projects {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    margin-inline: 0;
    padding: 0;
    overflow: visible;
  }

  .project {
    max-width: none;
  }
}
</style>
