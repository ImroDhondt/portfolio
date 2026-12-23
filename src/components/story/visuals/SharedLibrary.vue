<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProgress } from '../scene'

/** Two blocks of C# that plug into each other. */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const progress = useProgress(root, 'top 80%', 'center 48%')
</script>

<template>
  <div ref="root" class="blocks" :style="{ '--apart': 1 - progress }">
    <div class="block block--client"><strong>{{ t('story.library.client') }}</strong><span>C#</span></div>
    <div class="block block--shared"><strong>{{ t('story.library.shared') }}</strong><span>C#</span></div>
  </div>
</template>

<style scoped>
.blocks {
  display: grid;
  gap: 0;
  padding-block: 1rem;
  transform: skewY(-7deg);
}

.block {
  position: relative;
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: var(--space-4);
  min-height: clamp(170px, 17vw, 270px);
  padding: clamp(1.25rem, 2.6vw, 2.75rem);
  border-radius: clamp(18px, 2vw, 30px);
}

.block strong {
  font-size: clamp(1.6rem, 1rem + 2.3vw, 3.3rem);
  font-weight: 800;
  font-stretch: 118%;
  letter-spacing: -0.03em;
  line-height: 1;
}

.block span {
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: clamp(1.1rem, 1.6vw, 1.7rem);
}

.block--client {
  background-color: var(--hue);
  color: var(--bg);
  box-shadow: 0 18px 0 #a87b25;
  transform: translate(calc(var(--apart) * -14%), calc(var(--apart) * -24%));
}

/* Studs that fit into the block below. */
.block--client::after {
  content: '';
  position: absolute;
  z-index: 1;
  left: 12%;
  right: 12%;
  top: calc(100% + 18px);
  height: 26px;
  background: repeating-linear-gradient(to right, #a87b25 0 13%, transparent 13% 29%);
}

.block--shared {
  margin-top: 18px;
  background-color: #234e6e;
  box-shadow:
    inset 0 12px 0 rgb(3 14 24 / 0.35),
    0 18px 0 #12314a,
    0 70px 50px -30px rgb(1 10 12 / 0.9);
  transform: translate(calc(var(--apart) * 14%), calc(var(--apart) * 24%));
}
</style>
