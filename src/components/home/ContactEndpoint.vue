<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import ContactTable from '@/components/contact/ContactTable.vue'

/** Closing section of the home page: the same final card as on the contact page. */
const { t } = useI18n()
</script>

<template>
  <ContactTable heading="p" :intro="t('home.contactPrompt')" />
</template>
