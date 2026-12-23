<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import AvailabilityCard from './AvailabilityCard.vue'
import ChannelCards from './ChannelCards.vue'

/** The last card on the table: when Imro is available, and how to reach him. */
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
    <div class="table__ace"><AvailabilityCard /></div>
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

.table__ace {
  position: relative;
  justify-self: center;
  width: min(72%, 330px);
  margin-block: var(--space-5);
  transform: rotate(4deg);
}

@media (min-width: 620px) {
  .table {
    grid-template-columns: minmax(0, 1fr) clamp(200px, 30vw, 380px);
    column-gap: clamp(var(--space-6), 6vw, 5.5rem);
    align-items: center;
  }

  .table__channels {
    grid-column: 1 / -1;
    max-width: 760px;
  }

  .table__ace {
    grid-column: 2;
    grid-row: 1;
    width: 100%;
  }
}

@media (min-width: 1000px) {
  .table {
    row-gap: var(--space-7);
  }

  .table__statement {
    font-size: clamp(3rem, 4.8vw, 4.5rem);
  }

  .table__channels {
    grid-column: 1;
  }

  .table__ace {
    grid-row: 1 / 3;
  }

  .table--compact .table__statement {
    font-size: clamp(2.4rem, 3.6vw, 3.4rem);
  }
}
</style>
