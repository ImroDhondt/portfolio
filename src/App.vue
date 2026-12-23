<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import TableBackdrop from '@/components/layout/TableBackdrop.vue'

const { t } = useI18n()
const route = useRoute()

/** A new page slides in; switching language stays on the same page. */
const page = computed(() => `${String(route.name)}/${String(route.params.slug ?? '')}`)
</script>

<template>
  <TableBackdrop />
  <a class="skip-link" href="#main">{{ t('nav.skipToContent') }}</a>
  <AppHeader />
  <main id="main" tabindex="-1">
    <RouterView v-slot="{ Component }">
      <!-- Only between pages: the first page is there at once. -->
      <Transition name="page">
        <div :key="page">
          <component :is="Component" />
        </div>
      </Transition>
    </RouterView>
  </main>
  <AppFooter />
</template>

<style scoped>
.skip-link {
  position: absolute;
  left: var(--space-4);
  top: var(--space-2);
  z-index: 40;
  padding: var(--space-2) var(--space-4);
  background-color: var(--surface-elevated);
  border: var(--border-width) solid var(--cyan);
  border-radius: var(--radius-sm);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  text-decoration: none;
  transform: translateY(-200%);
  transition: transform var(--transition);
}

.skip-link:focus-visible {
  transform: translateY(0);
}

main {
  flex: 1 0 auto;
}

/* The old page leaves at once, so two pages never share the screen. */
.page-leave-active {
  display: none;
}

.page-enter-active {
  transition:
    opacity 400ms ease,
    transform 450ms var(--ease-out);
}

.page-enter-from {
  opacity: 0;
  transform: translateY(18px);
}

@media (prefers-reduced-motion: reduce) {
  .page-enter-active {
    transition: none;
  }
}

main:focus {
  outline: none;
}
</style>
