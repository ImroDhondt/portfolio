<script setup lang="ts">
import { computed } from 'vue'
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

function toggle(key: 'suit' | 'project', value: string) {
  emit('change', { [key]: props.state[key] === value ? null : value })
}
</script>

<template>
  <div class="controls">
    <div class="controls__top">
      <button type="button" class="deck" @click="emit('deal')">
        <span class="deck__pile" aria-hidden="true" data-deck>
          <span v-for="i in 4" :key="i" class="deck__card"></span>
        </span>
        {{ t('skillsPage.dealAll') }}
      </button>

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
    </div>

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

    <p class="controls__status">
      <strong aria-live="polite">{{ t('skillsPage.onTable', count) }}</strong>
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
  display: flex;
  align-items: center;
  gap: var(--space-4);
  min-height: 72px;
  padding: 0;
  border: 0;
  background: none;
  font-weight: 650;
  text-align: left;
  cursor: pointer;
}

.deck:hover {
  color: var(--cyan-bright);
}

.deck__pile {
  position: relative;
  flex: none;
  width: 50px;
  height: 68px;
}

.deck__card {
  position: absolute;
  inset: 0;
  border: 1px solid #5fa39f;
  border-radius: 7px;
  background:
    radial-gradient(circle at center, var(--cyan) 0 4px, #0d3238 4.5px 8px, transparent 8.5px),
    repeating-linear-gradient(45deg, #5fd8cb38 0 1.5px, transparent 1.5px 6px),
    repeating-linear-gradient(-45deg, #5fd8cb38 0 1.5px, transparent 1.5px 6px),
    #12424a;
  box-shadow: inset 0 0 0 3px #0d3238;
  transition: transform 320ms var(--ease-out);
}

.deck__card:nth-child(1) { transform: translate(-3px, 5px) rotate(-7deg); }
.deck__card:nth-child(2) { transform: translate(2px, 2px) rotate(4deg); }
.deck__card:nth-child(3) { transform: rotate(-2deg); }
.deck__card:nth-child(4) { transform: translate(1px, -3px) rotate(1deg); }
.deck:hover .deck__card:nth-child(1) { transform: translate(-8px, 6px) rotate(-16deg); }
.deck:hover .deck__card:nth-child(2) { transform: translate(8px, 3px) rotate(12deg); }
.deck:hover .deck__card:nth-child(4) { transform: translate(0, -7px) rotate(-3deg); }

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
  font-size: 0.6875rem;
  font-weight: 600;
  color: var(--text-soft);
  cursor: pointer;
}

.suit__mark {
  font-size: 28px;
  color: var(--hue);
  transition: transform 420ms var(--ease-spring);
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
    transform: translateY(-4px) scale(1.12);
  }

  .project:hover {
    color: var(--text);
    box-shadow: inset 0 0 0 1px var(--hue);
  }
}

@media (min-width: 820px) {
  .controls__top {
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: end;
    gap: var(--space-6);
  }

  .suits {
    grid-template-columns: repeat(10, minmax(0, 1fr));
  }

  .suit {
    font-size: 0.8125rem;
  }

  .suit__mark {
    font-size: 34px;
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
