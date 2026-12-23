<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { AnimatePresence, motion } from 'motion-v'
import { useLocale } from '@/composables/useLocale'
import { capabilities } from '@/data/capabilities'
import { archiveEntry } from '@/data/archive'
import { findProject } from '@/data/projects'
import ArtScene from '@/components/art/ArtScene.vue'

/** What Imro can do, with the project that proves it on stage beside it. */
const { t } = useI18n()
const { text, routeTo } = useLocale()

const rows = capabilities.map((item) => ({ ...item, projects: item.evidence.flatMap((slug) => findProject(slug) ?? []) }))
const active = ref(rows[0]!.key)
const shown = ref(rows[0]!.projects[0]!.slug)
const project = computed(() => findProject(shown.value)!)

function show(key: string, slug: string) {
  active.value = key
  shown.value = slug
}
</script>

<template>
  <div class="can">
    <ul class="can__list">
      <li
        v-for="row in rows"
        :key="row.key"
        class="can__row"
        :class="{ 'can__row--on': row.key === active }"
        :style="{ '--hue': archiveEntry(row.projects[0]!.slug).hue }"
        @pointerenter="active !== row.key && show(row.key, row.projects[0]!.slug)"
      >
        <h3 class="can__title">{{ text(row.title) }}</h3>
        <p class="can__items">{{ text(row.items).join(', ') }}</p>
        <p class="can__proof">
          <span class="can__label">{{ t('home.evidenceFrom') }}</span>
          <RouterLink
            v-for="item in row.projects"
            :key="item.slug"
            :to="routeTo('project', { slug: item.slug })"
            :style="{ '--hue': archiveEntry(item.slug).hue }"
            @pointerenter="show(row.key, item.slug)"
            @focus="show(row.key, item.slug)"
          >{{ item.title }}</RouterLink>
        </p>
      </li>
    </ul>

    <div class="can__stage" data-art-area aria-hidden="true">
      <AnimatePresence :initial="false">
        <motion.div
          :key="shown"
          class="can__card"
          :style="{ '--hue': archiveEntry(shown).hue }"
          :initial="{ rotateY: 70, x: 90, opacity: 0 }"
          :animate="{ rotateY: 0, x: 0, opacity: 1 }"
          :exit="{ rotateZ: -9, x: -110, opacity: 0 }"
          :transition="{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }"
        >
          <ArtScene :slug="shown" />
          <span class="can__name">{{ project.title }}</span>
        </motion.div>
      </AnimatePresence>
    </div>
  </div>
</template>

<style scoped>
.can {
  display: grid;
  gap: var(--space-7);
}

.can__row {
  display: grid;
  gap: var(--space-2);
  padding-block: var(--space-5);
}

.can__title {
  font-size: clamp(1.7rem, 1.1rem + 2.6vw, 3.4rem);
  font-weight: 800;
  line-height: 1;
}

.can__items {
  color: var(--text-soft);
}

.can__proof {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 var(--space-4);
  font-size: var(--text-sm);
}

.can__label {
  color: var(--muted);
}

.can__proof a {
  padding-block: 12px;
  font-weight: 600;
  color: var(--hue);
}

.can__stage {
  display: none;
}

@media (min-width: 900px) {
  .can {
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
    gap: var(--space-8);
    align-items: center;
  }

  .can__row {
    transition: opacity 300ms ease;
  }

  /* Dimmed rows keep readable contrast; only the emphasis moves. */
  .can__title {
    font-stretch: 100%;
    color: var(--muted);
    transition:
      color 300ms ease,
      font-stretch 500ms var(--ease-out);
  }

  .can__row--on .can__title {
    font-stretch: 125%;
    color: var(--text);
  }

  .can__stage {
    position: sticky;
    top: 96px;
    display: grid;
    aspect-ratio: 0.78;
    perspective: 1200px;
  }

  .can__card {
    grid-area: 1 / 1;
    position: relative;
    display: flex;
    align-items: end;
    overflow: hidden;
    border: 9px solid #0d3036;
    border-radius: 24px;
    box-shadow:
      0 0 0 1.5px var(--hue),
      0 40px 80px -30px black;
  }

  .can__name {
    position: relative;
    flex: 1;
    padding: var(--space-7) var(--space-4) var(--space-4);
    background: linear-gradient(transparent, rgb(3 17 20 / 0.92) 60%);
    font-size: var(--text-xl);
    font-weight: 750;
    font-stretch: 112%;
    line-height: 1.1;
    text-align: center;
  }
}
</style>
