<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ChannelCards from './ChannelCards.vue'

/** When Imro is available, and how to reach him. */
const props = defineProps<{ heading: 'h1' | 'p'; intro: string }>()
const { t } = useI18n()
const compact = computed(() => props.heading === 'p')
</script>

<template>
  <div class="table" :class="{ 'table--compact': compact }" data-card-area>
    <div class="table__lead">
      <i18n-t :tag="heading" keypath="contactPage.statement" class="table__statement" scope="global">
        <template #when>
          <strong>{{ t('contactPage.when') }}</strong>
        </template>
      </i18n-t>
      <p class="table__intro">{{ intro }}</p>
    </div>
    <ChannelCards class="table__channels" />
  </div>
</template>

<style scoped>
.table {
  display: grid;
  gap: var(--space-6);
}

.table__lead {
  display: grid;
  gap: var(--space-4);
}

.table__statement {
  max-width: 13ch;
  font-size: clamp(2.3rem, 1.35rem + 3.9vw, 4.6rem);
  font-weight: 820;
  font-stretch: 122%;
  line-height: 0.95;
  letter-spacing: -0.03em;
  text-wrap: balance;
}

.table__statement strong {
  font-weight: inherit;
  color: var(--cyan);
}

.table__intro {
  max-width: 52ch;
  color: var(--text-soft);
  font-size: var(--text-lg);
  line-height: 1.5;
}

@media (min-width: 1000px) {
  .table {
    grid-template-columns: minmax(0, 0.92fr) minmax(0, 1fr);
    column-gap: var(--space-8);
    align-items: center;
  }

  .table__statement {
    font-size: clamp(2.9rem, 4.3vw, 4.1rem);
  }

  .table--compact .table__statement {
    font-size: clamp(2.4rem, 3.6vw, 3.4rem);
  }
}
</style>
