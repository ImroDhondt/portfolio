<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { capabilities } from '@/data/capabilities'
import { archiveEntry } from '@/data/archive'
import { findProject } from '@/data/projects'

/** What Imro can do, with the project that proves it on stage beside it. */
const { t } = useI18n()
const base = import.meta.env.BASE_URL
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

    <div class="can__stage" aria-hidden="true">
      <Transition name="swap">
        <div
          :key="shown"
          class="can__card"
          :style="{ '--hue': archiveEntry(shown).hue }"
        >
          <img class="can__art" :src="`${base}art/${shown}/card-full.webp`" alt="" loading="lazy" decoding="async" />
          <span class="can__name">{{ project.title }}</span>
        </div>
      </Transition>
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
  font-size: clamp(1.4rem, 1.2rem + 0.9vw, 2rem);
  line-height: 1.1;
}

.can__items {
  max-width: var(--measure);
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

  /* Dimmed rows keep readable contrast; only the emphasis moves. */
  .can__title {
    color: var(--text-soft);
    transition: color 300ms ease;
  }

  .can__row--on .can__title {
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
      0 0 0 1px color-mix(in srgb, var(--hue) 60%, transparent),
      0 40px 80px -30px black;
  }

  .swap-enter-active,
  .swap-leave-active {
    transition:
      opacity 350ms ease,
      transform 400ms var(--ease-out);
  }

  .swap-enter-from {
    opacity: 0;
    transform: translateX(24px);
  }

  .swap-leave-to {
    opacity: 0;
    transform: translateX(-24px);
  }

  .can__art {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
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
