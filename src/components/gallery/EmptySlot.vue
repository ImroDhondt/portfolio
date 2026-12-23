<script setup lang="ts">
/** The outline printed on the table where a card should be, with a message in it. */
</script>

<template>
  <div class="slot">
    <svg class="slot__print" viewBox="0 0 200 286" aria-hidden="true">
      <rect x="3" y="3" width="194" height="280" rx="17" />
      <rect x="13" y="13" width="174" height="214" rx="10" />
      <path d="m100 217 14 10-14 10-14-10z" />
    </svg>
    <div class="slot__text"><slot /></div>
  </div>
</template>

<style scoped>
.slot {
  display: grid;
  gap: var(--space-6) var(--space-8);
  align-items: center;
  justify-content: center;
  justify-items: center;
  min-height: 420px;
  padding-block: var(--space-5);
}

.slot__print {
  width: min(230px, 52vw);
  transform: rotate(-5deg);
  fill: rgba(1, 10, 12, 0.28);
  stroke: var(--border-strong);
  stroke-width: 1.6;
  stroke-dasharray: 7 6;
}

.slot__print path {
  fill: var(--border-strong);
  stroke: none;
}

.slot__text {
  display: grid;
  gap: var(--space-4);
  justify-items: start;
  color: var(--text-soft);
}

.slot__text :deep(h2) {
  max-width: 14ch;
  color: var(--text);
  font-size: var(--text-4xl);
  font-weight: 850;
  font-stretch: 122%;
  line-height: 0.96;
  letter-spacing: -0.035em;
}

/* Phones: the message first, the drawing below it. */
@media (max-width: 719px) {
  .slot {
    align-content: start;
    justify-items: start;
  }

  .slot__print {
    order: 1;
    justify-self: center;
  }
}

@media (min-width: 720px) {
  .slot {
    grid-template-columns: auto auto;
  }
}
</style>
