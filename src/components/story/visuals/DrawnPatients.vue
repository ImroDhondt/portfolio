<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProgress } from '../scene'

/**
 * Patients from the real game. A filter traces their outlines, and scrolling
 * wipes from that sketch to the finished drawing.
 */
const { t } = useI18n()
const src = `${import.meta.env.BASE_URL}shots/freeze-or-sneeze/lineup.webp`
const root = ref<HTMLElement | null>(null)
const progress = useProgress(root, 'top 70%', 'center 46%')
</script>

<template>
  <div ref="root" class="drawn" :style="{ '--p': progress }">
    <svg class="drawn__filter" aria-hidden="true">
      <filter id="trace" color-interpolation-filters="sRGB">
        <feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0" />
        <feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" />
        <!-- Bright edges become ice-blue lines on petrol. -->
        <feColorMatrix values="1.7 0 0 0 .03 2.5 0 0 0 .13 2.9 0 0 0 .16 0 0 0 1 0" />
      </filter>
    </svg>
    <img class="drawn__sketch" :src="src" alt="" width="984" height="665" loading="lazy" decoding="async" />
    <img class="drawn__done" :src="src" :alt="t('story.patients.label')" width="984" height="665" loading="lazy" decoding="async" />
    <span class="drawn__edge" aria-hidden="true"></span>
  </div>
</template>

<style scoped>
.drawn {
  position: relative;
  overflow: hidden;
  border: 8px solid #1c454b;
  border-radius: clamp(24px, 3.4vw, 44px);
  background-color: #082329;
}

.drawn__filter {
  position: absolute;
  width: 0;
  height: 0;
}

.drawn img {
  width: 100%;
  height: auto;
}

.drawn__sketch {
  filter: url('#trace');
}

.drawn__done {
  position: absolute;
  inset: 0;
  clip-path: inset(0 calc(100% - var(--p) * 100%) 0 0);
}

.drawn__edge {
  position: absolute;
  inset: 0 auto 0 calc(var(--p) * 100%);
  width: 4px;
  background-color: var(--hue);
  box-shadow: 0 0 26px 4px var(--hue);
}
</style>
