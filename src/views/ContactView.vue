<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useSeo } from '@/composables/useSeo'
import { profile } from '@/data/profile'
import ContactTable from '@/components/contact/ContactTable.vue'

const { t } = useI18n()
const { text } = useLocale()

useSeo({
  title: () => t('meta.contact'),
  description: () => t('meta.contactDescription'),
})
</script>

<template>
  <div class="contact">
    <div class="container">
      <ContactTable heading="h1" :intro="`${text(profile.availability)} ${t('contact.intro')}`" />
    </div>
  </div>
</template>

<style scoped>
.contact {
  padding-block: var(--space-6) var(--space-7);
  overflow-x: clip;
}
</style>
