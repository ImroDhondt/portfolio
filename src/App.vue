<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { motion, MotionConfig } from 'motion-v'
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
  <MotionConfig reduced-motion="user">
    <AppHeader />
  </MotionConfig>
  <main id="main" tabindex="-1">
    <MotionConfig reduced-motion="user">
      <RouterView v-slot="{ Component }">
        <motion.div
          :key="page"
          :initial="{ opacity: 0, y: 18 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }"
        >
          <component :is="Component" />
        </motion.div>
      </RouterView>
    </MotionConfig>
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

main:focus {
  outline: none;
}
</style>
