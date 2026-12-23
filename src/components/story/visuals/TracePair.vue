<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProgress } from '../scene'

/** Two halves of one record that click together: the change and its log entry. */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const progress = useProgress(root, 'top 85%', 'center 50%')
</script>

<template>
  <div ref="root" class="pair" :class="{ 'pair--locked': progress > 0.97 }" :style="{ '--gap': 1 - progress }">
    <div class="pair__half pair__half--change">
      <strong>{{ t('story.trace.change') }}</strong>
      <span class="field" aria-hidden="true"><i></i></span>
      <span class="field field--new" aria-hidden="true"><i class="old"></i><i></i></span>
      <span class="field" aria-hidden="true"><i class="short"></i></span>
    </div>
    <div class="pair__half pair__half--trace">
      <strong>{{ t('story.trace.trace') }}</strong>
      <span v-for="n in 3" :key="n" class="stamp" :class="{ 'stamp--new': n === 2 }" aria-hidden="true"><b></b><i></i></span>
    </div>
    <p class="pair__one">{{ t('story.trace.one') }}</p>
  </div>
</template>

<style scoped>
.pair {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding-bottom: 4rem;
}

.pair__half {
  --notch: clamp(16px, 2.4vw, 36px);
  display: grid;
  align-content: start;
  gap: clamp(0.8rem, 1.5vw, 1.4rem);
  min-height: clamp(270px, 28vw, 430px);
  padding: clamp(1.1rem, 2.2vw, 2.25rem);
  background-color: var(--bg);
  color: var(--text);
}

.pair__half strong {
  margin-bottom: var(--space-3);
  font-size: clamp(1.15rem, 0.8rem + 1.1vw, 1.8rem);
  font-weight: 760;
  line-height: 1.1;
}

/* The edges fit into each other like a torn ticket. */
.pair__half--change {
  margin-right: calc(var(--notch) / -2);
  padding-right: calc(var(--notch) + 0.9rem);
  border-radius: 26px 0 0 26px;
  clip-path: polygon(0 0, 100% 0, calc(100% - var(--notch)) 12.5%, 100% 25%, calc(100% - var(--notch)) 37.5%, 100% 50%, calc(100% - var(--notch)) 62.5%, 100% 75%, calc(100% - var(--notch)) 87.5%, 100% 100%, 0 100%);
  transform: translateX(calc(var(--gap) * -14%)) rotate(calc(var(--gap) * -5deg));
}

.pair__half--trace {
  margin-left: calc(var(--notch) / -2);
  padding-left: calc(var(--notch) + 0.9rem);
  border-radius: 0 26px 26px 0;
  background-color: #14444a;
  clip-path: polygon(var(--notch) 0, 100% 0, 100% 100%, var(--notch) 100%, 0 87.5%, var(--notch) 75%, 0 62.5%, var(--notch) 50%, 0 37.5%, var(--notch) 25%, 0 12.5%);
  transform: translateX(calc(var(--gap) * 14%)) rotate(calc(var(--gap) * 5deg));
}

.field {
  display: flex;
  align-items: center;
  gap: 10px;
  height: clamp(38px, 3.6vw, 54px);
  padding-inline: 12px;
  border-radius: 10px;
  background-color: rgb(238 247 244 / 0.1);
}

.field i,
.stamp i {
  flex: 1;
  height: 9px;
  border-radius: 5px;
  background-color: rgb(238 247 244 / 0.4);
}

.field .short {
  flex: 0 0 55%;
}

.field--new {
  background-color: var(--hue);
}

.field--new i {
  background-color: var(--bg);
}

.field--new .old {
  position: relative;
  opacity: 0.45;
}

.field--new .old::after {
  content: '';
  position: absolute;
  inset: 3px -5px auto;
  height: 3px;
  background-color: var(--bg);
}

.stamp {
  display: flex;
  align-items: center;
  gap: 12px;
  height: clamp(38px, 3.6vw, 54px);
}

.stamp b {
  width: 16px;
  height: 16px;
  border: 3px solid rgb(238 247 244 / 0.5);
  border-radius: 50%;
}

.stamp--new b {
  border-color: var(--hue);
  background-color: var(--hue);
}

.stamp--new i {
  background-color: var(--hue);
}

.pair__one {
  position: absolute;
  inset: auto 0 0;
  max-width: none;
  padding-top: 0.6rem;
  border-top: 4px solid var(--bg);
  text-align: center;
  font-size: var(--text-lg);
  font-weight: 750;
  opacity: calc(1 - var(--gap) * 0.6);
}
</style>
