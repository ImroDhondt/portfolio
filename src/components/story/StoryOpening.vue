<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import type { Project } from '@/types/content'
import type { Story } from '@/data/story'
import ArtScene from '@/components/art/ArtScene.vue'
import { gsap, ScrollTrigger, useScene } from './scene'

/**
 * The project card opens into its artwork. The artwork then stays put while
 * the title and the first lines scroll over it and the camera moves in.
 */
const props = defineProps<{ project: Project; story: Story; links: { href: string; label: string }[] }>()
defineEmits<{ details: [] }>()

const { t } = useI18n()
const { text, routeTo } = useLocale()

const root = ref<HTMLElement | null>(null)
const zoom = ref(0)

/** Rough width of a line in average letters. An M needs far more room than an i. */
function letters(line: string): number {
  return [...line].reduce((sum, c) => sum + (/[mwMW]/.test(c) ? 1.53 : /[A-Z]/.test(c) ? 1.14 : /[ iljtfr.]/.test(c) ? 0.58 : 1), 0)
}

/** The widest line and word decide how large the title can be. */
const fit = computed(() => ({
  '--line': Math.max(9.4, ...props.story.title.map(letters)),
  '--word': Math.max(8, ...props.project.title.split(' ').map(letters)),
}))
/** The first sentence of the role is short enough for the opening. */
const role = computed(() => text(props.project.role).split('. ')[0]!.replace(/\.$/, ''))

useScene(root, (el) => {
  gsap
    .timeline({
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.4, onUpdate: (self) => (zoom.value = self.progress) },
    })
    .to('.open__world', { scale: 1.3, ease: 'none' })

  if (window.scrollY > 40) return
  // Start as a card in the middle of the table, then grow past the screen.
  const width = el.clientWidth
  const height = window.innerHeight
  const tall = Math.min(height * 0.66, width * 1.05)
  const wide = (tall * 5) / 7
  const left = (width - wide) / 2
  const top = (height - tall) / 2 + 16
  const card = { left, top, width: wide, height: tall }
  gsap
    .timeline({ defaults: { duration: 1.05, ease: 'expo.inOut' }, onComplete: () => ScrollTrigger.refresh() })
    .fromTo(
      el,
      {
        clipPath: `inset(${top}px ${left}px ${el.offsetHeight - top - tall}px ${left}px round 24px)`,
        rotate: -4,
        transformOrigin: `50% ${height / 2}px`,
      },
      {
        clipPath: `inset(0px 0px ${el.offsetHeight - height}px 0px round 0px)`,
        rotate: 0,
        clearProps: 'clipPath,transform,transformOrigin',
      },
      0.2,
    )
    .fromTo(
      '.open__frame',
      { display: 'block', ...card },
      { left: -24, top: -24, width: width + 48, height: height + 48, clearProps: 'all' },
      0.2,
    )
    .from('.open__art', { scale: 1.22, duration: 1.5, ease: 'expo.out', clearProps: 'transform' }, 0.45)
    .from('.open__line > span', { yPercent: 105, duration: 0.9, stagger: 0.08, ease: 'expo.out', clearProps: 'transform' }, 0.85)
    .from('.open__rise', { opacity: 0, y: 26, duration: 0.7, stagger: 0.06, ease: 'expo.out', clearProps: 'opacity,transform' }, 1)
})
</script>

<template>
  <section ref="root" class="open" data-art-area>
    <div class="open__stage" aria-hidden="true">
      <div class="open__world">
        <div class="open__art">
          <ArtScene :slug="project.slug" size="wide" :zoom="zoom" :focus="story.focus" eager />
        </div>
      </div>
    </div>

    <div class="open__head">
      <RouterLink class="open__back open__rise" :to="routeTo('projects')">← {{ t('actions.backToProjects') }}</RouterLink>
      <h1 class="open__title" :style="fit">
        <template v-for="(line, i) in story.title" :key="line">
          <template v-if="i">{{ ' ' }}</template>
          <span class="open__line"><span>{{ line }}</span></span>
        </template>
      </h1>
      <div class="open__row">
        <p class="open__tagline open__rise">{{ text(project.tagline) }}</p>
        <div class="open__side">
          <dl class="open__facts open__rise">
            <div>
              <dt class="visually-hidden">{{ t('status.label') }}</dt>
              <dd class="open__status">{{ t(`status.${project.status}`) }}</dd>
            </div>
            <div v-if="project.team">
              <dt class="visually-hidden">{{ t('ownership.label') }}</dt>
              <dd>{{ t('ownership.team') }}, {{ project.team.label }}</dd>
            </div>
            <div>
              <dt class="visually-hidden">{{ t('projects.role') }}</dt>
              <dd>{{ role }}</dd>
            </div>
          </dl>
          <div class="open__links open__rise">
            <a
              v-for="(link, i) in links"
              :key="link.href"
              class="button"
              :class="{ 'button--primary': i === 0 }"
              :href="link.href"
              rel="noopener noreferrer"
              target="_blank"
            >
              {{ link.label }} ↗
            </a>
            <a class="open__more" href="#details" @click.prevent="$emit('details')">{{ t('story.toDetails') }} ↓</a>
          </div>
        </div>
      </div>
    </div>

    <div class="open__lead">
      <p>{{ text(story.lead) }}</p>
    </div>
    <div class="open__frame" aria-hidden="true"></div>
  </section>
</template>

<style scoped>
.open {
  position: relative;
  /* Reach under the sticky page header. */
  margin-top: -64px;
  overflow: clip;
  border-radius: 0 0 44px 44px;
  background-color: var(--bg);
}

.open__stage {
  position: sticky;
  top: 0;
  height: 100svh;
  margin-bottom: -100svh;
  overflow: hidden;
}

.open__world,
.open__art {
  position: absolute;
  inset: 0;
}

.open__world {
  bottom: 18%;
  mask-image: linear-gradient(#000 70%, transparent);
  transform-origin: 50% 45%;
}

/* Only the opening animation shows the frame of the card. */
.open__frame {
  position: absolute;
  z-index: 1;
  display: none;
  border: 14px solid #1c454b;
  border-radius: 24px;
  box-shadow: inset 0 0 0 3px var(--hue);
}

.open__head,
.open__lead {
  position: relative;
  padding-inline: clamp(1rem, 4.4vw, 5rem);
}

.open__head {
  display: grid;
  grid-template: auto 1fr auto / minmax(0, 1fr);
  min-height: 100svh;
  padding-block: calc(64px + var(--space-5)) clamp(1.75rem, 5svh, 3.5rem);
  background: linear-gradient(to top, rgb(6 24 27 / 0.97) 0, rgb(6 24 27 / 0.86) 24%, rgb(6 24 27 / 0.42) 42%, transparent 60%);
}

.open__back {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  justify-self: start;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-pill);
  background-color: rgb(6 24 27 / 0.72);
  color: var(--text);
  font-size: var(--text-sm);
  font-weight: 600;
  text-decoration: none;
}

.open__title {
  align-self: end;
  margin-bottom: clamp(1rem, 2.6svh, 2rem);
  font-size: clamp(2.5rem, calc(90vw / (var(--word) * 0.76)), 8rem);
  font-weight: 820;
  font-stretch: 125%;
  letter-spacing: -0.03em;
  line-height: 0.92;
  text-wrap: wrap;
}

.open__row {
  display: grid;
  gap: var(--space-5);
}

.open__tagline {
  max-width: 30ch;
  font-size: clamp(1.15rem, 0.95rem + 0.9vw, 1.75rem);
  font-weight: 560;
  line-height: 1.3;
  text-wrap: balance;
}

.open__side {
  display: grid;
  align-content: end;
  gap: var(--space-4);
}

.open__facts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-5);
  color: var(--text-soft);
  font-weight: 550;
}

.open__facts dd {
  margin: 0;
}

.open__status {
  color: var(--hue);
}

.open__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-4);
}

.open__links .button:not(.button--primary) {
  background-color: rgb(6 24 27 / 0.6);
}

.open__more {
  padding-block: var(--space-3);
  font-weight: 600;
}

/* The first lines of the story, over the artwork that is still there. */
.open__lead {
  display: grid;
  align-items: center;
  min-height: 64svh;
  padding-block: 12svh 14svh;
  background: linear-gradient(to bottom, rgb(6 24 27 / 0.97), rgb(6 24 27 / 0.66) 30%, rgb(6 24 27 / 0.7) 70%, rgb(6 24 27 / 0.9));
}

.open__lead p {
  max-width: 28ch;
  font-size: clamp(1.5rem, 0.9rem + 2.7vw, 3.4rem);
  font-weight: 640;
  font-stretch: 106%;
  letter-spacing: -0.024em;
  line-height: 1.14;
  text-wrap: balance;
}

@media (max-width: 719px) {
  .open {
    border-radius: 0 0 28px 28px;
  }

  .open__lead p {
    overflow-wrap: break-word;
  }

  .open__world {
    bottom: 34%;
  }

  .open__head {
    background: linear-gradient(to top, var(--bg) 36%, rgb(6 24 27 / 0.72) 50%, transparent 72%);
  }
}

@media (min-width: 720px) {
  .open__title {
    font-size: clamp(3rem, min(calc(90vw / (var(--line) * 0.76)), 22svh), 8.5rem);
  }

  .open__line {
    display: block;
    white-space: nowrap;
    /* Room for descenders inside the mask. */
    overflow: clip;
    overflow-clip-margin: 0.02em;
    padding-bottom: 0.12em;
    margin-bottom: -0.12em;
  }

  .open__line > span {
    display: block;
  }

  .open__row {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: var(--space-7);
  }

  .open__side {
    justify-items: end;
    max-width: 38rem;
  }

  .open__facts,
  .open__links {
    justify-content: flex-end;
  }
}
</style>
