<script setup lang="ts">
import { artUrl } from './focus'
import { archiveEntry } from '@/data/archive'

/** A project as a small card from the hand. The parent decides its width. */
defineProps<{ slug: string; title: string }>()
</script>

<template>
  <span class="mini" :style="{ '--hue': archiveEntry(slug).hue }">
    <span class="mini__window">
      <img :src="artUrl(slug, 'card')" alt="" width="732" height="900" loading="lazy" decoding="async" />
      <img :src="artUrl(slug, 'card-hero')" alt="" width="732" height="900" loading="lazy" decoding="async" />
    </span>
    <span class="mini__gem" aria-hidden="true"></span>
    <span class="mini__title">{{ title }}</span>
  </span>
</template>

<style scoped>
.mini {
  container-type: inline-size;
  position: relative;
  display: block;
  aspect-ratio: 200 / 286;
  border-radius: 8.5%/6%;
  background: linear-gradient(160deg, #225a62, #0b2c31 32%, #08262a);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.2) inset,
    0 18px 34px -14px rgba(1, 10, 12, 0.95);
}

.mini__window {
  position: absolute;
  inset: 4% 5.6% 20%;
  overflow: hidden;
  border: 1.6cqw solid var(--hue);
  border-radius: 6cqw;
  background-color: var(--bg-elevated);
}

.mini__window img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mini__gem {
  position: absolute;
  bottom: 17.6%;
  left: 50%;
  width: 13cqw;
  height: 8cqw;
  margin-left: -6.5cqw;
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
  background-color: var(--hue);
}

.mini__title {
  position: absolute;
  inset: auto 4% 0;
  display: grid;
  place-items: center;
  height: 18%;
  font-size: 8cqw;
  font-weight: 750;
  font-stretch: 112%;
  line-height: 1.05;
  text-align: center;
  color: #fff;
}
</style>
