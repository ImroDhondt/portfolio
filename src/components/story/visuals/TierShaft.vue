<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { DEMO_TIERS } from '@/data/edgeCaseDemo'
import { useProgress } from '../scene'

/** The six tiers as floors of a shaft. The bug sinks through them on scroll. */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const progress = useProgress(root, 'top 62%', 'bottom 72%')
/** Floor the bug is on, 0 to 5. */
const floor = computed(() => Math.min(5, Math.floor(progress.value * 6)))
</script>

<template>
  <div ref="root" class="shaft" :style="{ '--p': progress, '--tone': DEMO_TIERS[floor]!.color }">
    <ol class="shaft__floors">
      <li
        v-for="(tier, i) in DEMO_TIERS"
        :key="tier.name"
        class="floor"
        :class="{ 'floor--lit': i <= floor }"
        :style="{ '--tier': tier.color, '--i': i }"
      >
        <span class="floor__name">{{ tier.name }}</span>
        <span class="floor__points">
          <span aria-hidden="true">{{ tier.points }}</span>
          <span class="visually-hidden">{{ t('story.tiers.points', { n: tier.points }) }}</span>
        </span>
      </li>
    </ol>
    <div class="shaft__thread" aria-hidden="true">
      <svg class="shaft__bug" viewBox="-50 -46 100 96">
        <g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-18-8-36-20-40-36M18-8 36-20 40-36M-22 4-42 0-48-12M22 4 42 0 48-12M-22 14-42 20-46 34M22 14 42 20 46 34M-15 24-28 36-28 46M15 24 28 36 28 46" />
        </g>
        <circle cy="-14" r="13" fill="currentColor" />
        <ellipse cy="10" rx="23" ry="24" fill="currentColor" />
        <path d="M-10 2-2 9-10 16M2 17h9" fill="none" stroke="#06181b" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.shaft {
  position: relative;
}

.floor {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  height: clamp(84px, 11vw, 158px);
  /* The shaft gets narrower on the way down. */
  margin-inline: calc(var(--i) * 3.4%);
  padding-inline: clamp(1rem, 3vw, 3rem);
  background: linear-gradient(to bottom, color-mix(in srgb, var(--tier) 26%, #06181b), color-mix(in srgb, var(--tier) 7%, #06181b));
}

.floor:first-child {
  border-radius: clamp(14px, 2vw, 28px) clamp(14px, 2vw, 28px) 0 0;
}

.floor:last-child {
  border-radius: 0 0 clamp(14px, 2vw, 28px) clamp(14px, 2vw, 28px);
}

/* A floor breaks where the bug fell through. */
.floor::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 6px;
  background-color: var(--tier);
}

.floor--lit::before {
  mask: linear-gradient(to right, #000 calc(50% - 54px), transparent 0 calc(50% + 54px), #000 0);
}

.floor__name,
.floor__points {
  color: color-mix(in oklab, var(--tier) 72%, white);
  font-weight: 800;
  font-stretch: 125%;
  letter-spacing: -0.03em;
  line-height: 1;
  transition: opacity 400ms ease;
}

.floor__name {
  max-width: 38%;
  font-size: clamp(1.1rem, 0.6rem + 2.3vw, 2.9rem);
}

.floor__points {
  font-size: clamp(2.6rem, 0.6rem + 7.4vw, 8rem);
  font-variant-numeric: tabular-nums;
}

.floor:not(.floor--lit) .floor__name,
.floor:not(.floor--lit) .floor__points {
  opacity: 0.85;
}

.shaft__thread {
  position: absolute;
  left: 50%;
  top: -3.75rem;
  bottom: 0;
  width: 0;
  pointer-events: none;
}

.shaft__thread::before {
  content: '';
  position: absolute;
  left: -1px;
  top: 0;
  width: 2px;
  height: calc(100% * var(--p) * 0.9);
  background: linear-gradient(to bottom, transparent, var(--tone) 40%);
}

.shaft__bug {
  position: absolute;
  top: calc(100% * var(--p) * 0.9);
  left: 0;
  width: clamp(52px, 7vw, 96px);
  max-width: none;
  color: var(--tone);
  filter: drop-shadow(0 0 22px color-mix(in srgb, var(--tone) 60%, transparent));
  transform: translate(-50%, -12%);
  transition: color 240ms ease;
}

@media (max-width: 719px) {
  .floor__name {
    max-width: 30%;
    font-size: 1.02rem;
  }

  .floor__points {
    font-size: 2.1rem;
  }

  .shaft__thread {
    top: -1.75rem;
  }

  .shaft__bug {
    width: 44px;
  }
}
</style>
