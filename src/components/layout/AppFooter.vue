<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useLocale } from '@/composables/useLocale'
import { profile } from '@/data/profile'
import { projects } from '@/data/projects'
import MiniCard from '@/components/gallery/MiniCard.vue'

/** The edge of the table: the name, every way on, and the deck to pick from. */
const { t } = useI18n()
const { routeTo } = useLocale()
const route = useRoute()
const year = new Date().getFullYear()

const pages = ['home', 'projects', 'about', 'skills', 'contact']
/** Only on pages that do not deal the project cards themselves. */
const showDeck = computed(() => ['about', 'skills', 'contact'].includes(String(route.name)))
</script>

<template>
  <footer class="footer">
    <div class="container footer__inner">
      <div class="footer__sign">
        <p class="footer__name">{{ profile.name }}</p>
        <p class="footer__rights">{{ t('footer.rights', { year }) }}</p>
      </div>
      <nav class="footer__links" :aria-label="t('contactPage.footer.pages')">
        <ul>
          <li v-for="name in pages" :key="name">
            <RouterLink :to="routeTo(name)">{{ t(`nav.${name}`) }}</RouterLink>
          </li>
        </ul>
      </nav>
      <ul class="footer__links" :aria-label="t('contactPage.footer.contact')">
        <li>
          <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
        </li>
        <li>
          <a :href="profile.github" rel="noopener noreferrer" target="_blank">{{ t('actions.github') }} ↗</a>
        </li>
        <li>
          <a :href="profile.linkedin" rel="noopener noreferrer" target="_blank">{{ t('actions.linkedin') }} ↗</a>
        </li>
      </ul>
    </div>

    <ul v-if="showDeck" class="deck" :aria-label="t('contactPage.footer.projects')">
      <li v-for="(project, index) in projects" :key="project.slug" :style="{ '--at': index - (projects.length - 1) / 2 }">
        <RouterLink :to="routeTo('project', { slug: project.slug })">
          <MiniCard :slug="project.slug" :title="project.title" />
        </RouterLink>
      </li>
    </ul>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  margin-top: var(--space-8);
  overflow: hidden;
  background: linear-gradient(#0a2529, #04100f);
  box-shadow: 0 1px 0 #2a5c64 inset;
}

.footer__inner {
  display: grid;
  gap: var(--space-5) var(--space-8);
  padding-block: var(--space-7) var(--space-6);
}

.footer__name {
  font-size: clamp(1.75rem, 1.3rem + 2vw, 3rem);
  font-weight: var(--speak-weight);
  font-stretch: var(--speak-width);
  line-height: 1.05;
  letter-spacing: var(--speak-tracking);
}

.footer__rights {
  margin-top: var(--space-4);
  font-size: var(--text-sm);
  color: var(--muted);
}

.footer__links a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: 600;
  color: var(--text-soft);
  text-decoration: none;
}

.footer__links a:hover {
  color: var(--cyan-bright);
  text-decoration: underline;
}

.footer__links,
.footer__links ul {
  display: flex;
  flex-wrap: wrap;
  column-gap: var(--space-5);
}

@media (min-width: 860px) {
  .footer__inner {
    grid-template-columns: minmax(0, 1fr) auto auto;
    padding-top: var(--space-8);
  }

  .footer__links,
  .footer__links ul {
    display: block;
  }

  .footer__links a {
    min-height: 44px;
  }
}

/* A hand held at the bottom edge of the page, half out of sight. */
.deck {
  --size: clamp(88px, 21vw, 150px);
  position: relative;
  height: calc(var(--size) * 0.92);
}

.deck li {
  position: absolute;
  top: calc(var(--size) * 0.2);
  left: calc(50% - var(--size) / 2);
  width: var(--size);
  /* On phones the cards overlap to stay within the screen. */
  transform: translateX(calc(var(--at) * min(92%, 13.2vw))) translateY(calc(var(--at) * var(--at) * 2.6%))
    rotate(calc(var(--at) * 2deg));
}

.deck a {
  display: block;
  border-radius: 14px;
  transition: transform 460ms var(--ease-out);
}

.deck a:hover,
.deck a:focus-visible {
  transform: translateY(-13%);
}

.deck li:hover,
.deck li:focus-within {
  z-index: 1;
}
</style>
