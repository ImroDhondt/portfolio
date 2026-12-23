<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import gsap from 'gsap'
import { profile } from '@/data/profile'

/** Email, GitHub and LinkedIn as three playing cards. Each one is a plain link. */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const state = ref<'idle' | 'copied' | 'failed'>('idle')
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
let context: gsap.Context | undefined
let toss: gsap.core.Timeline | undefined
let timer = 0

const channels = computed(() => [
  { id: 'email', name: t('contact.emailLabel'), href: `mailto:${profile.email}`, address: profile.email, action: t('contactPage.emailAction') },
  { id: 'github', name: t('contact.githubLabel'), href: profile.github, address: 'github.com/ImroDhondt', action: t('contactPage.githubAction') },
  { id: 'linkedin', name: t('contact.linkedinLabel'), href: profile.linkedin, address: profile.linkedin.replace(/^https?:\/\/(www\.)?|\/$/g, ''), action: t('contactPage.linkedinAction') },
])

const copyLabel = computed(() => {
  if (state.value === 'copied') return t('contactPage.copied')
  return state.value === 'failed' ? t('contactPage.copyFailed') : t('contactPage.copy')
})

/** The card is tossed up, turns over once and lands in a spray of gems. */
function celebrate() {
  const card = root.value?.querySelector<HTMLElement>('.channel--email .channel__card')
  if (!card || still()) return
  toss?.progress(1)
  context?.add(() => {
    const sparks = gsap.utils.toArray<HTMLElement>('.channel__spark')
    toss = gsap
      .timeline()
      .to(card, { y: -54, scale: 1.06, duration: 0.32, ease: 'power2.out' })
      .to(card, { rotationY: 360, duration: 0.72, ease: 'power2.inOut' }, 0)
      .to(card, { y: 0, scale: 1, duration: 0.3, ease: 'power3.in' }, 0.42)
      .set(sparks, { opacity: 1 }, 0.7)
      .fromTo(
        sparks,
        { x: 0, y: 0, scale: 1, rotation: 0 },
        {
          x: (i) => Math.cos((i / sparks.length) * Math.PI * 2) * (130 + (i % 3) * 46),
          y: (i) => Math.sin((i / sparks.length) * Math.PI * 2) * (130 + (i % 3) * 40),
          rotation: (i) => 90 + i * 24,
          duration: 0.95,
          ease: 'power3.out',
        },
        0.7,
      )
      .to(sparks, { scale: 0, duration: 0.45, ease: 'power2.in' }, 1.2)
      .set([card, ...sparks], { clearProps: 'all' })
  })
}

async function copy() {
  window.clearTimeout(timer)
  try {
    await navigator.clipboard.writeText(profile.email)
    state.value = 'copied'
    celebrate()
  } catch {
    // Clipboard access can be blocked; the address stays readable on the card.
    state.value = 'failed'
  }
  timer = window.setTimeout(() => (state.value = 'idle'), 2600)
}

onMounted(() => {
  context = gsap.context(() => {
    if (still()) return
    gsap.from('.channel__card', {
      y: 48,
      rotation: (i) => 5 - i * 3,
      duration: 0.9,
      delay: 0.12,
      ease: 'expo.out',
      stagger: 0.09,
      clearProps: 'transform',
    })
  }, root.value!)
})

onBeforeUnmount(() => {
  window.clearTimeout(timer)
  toss?.kill()
  context?.revert()
})
</script>

<template>
  <div>
    <ul ref="root" class="channels" :aria-label="t('contactPage.channelsLabel')">
      <li v-for="channel in channels" :key="channel.id" class="channel" :class="`channel--${channel.id}`">
        <div class="channel__card">
          <span class="channel__pip" aria-hidden="true">
            <svg viewBox="0 0 24 24"><use :href="`#pip-${channel.id}`" /></svg>
          </span>

          <svg v-if="channel.id === 'email'" class="channel__sign channel__sign--mail" viewBox="0 0 120 96" aria-hidden="true">
            <path class="mail__back" d="M8 34 60 4l52 30v54H8z" />
            <g class="mail__letter">
              <rect x="20" y="22" width="80" height="60" rx="4" />
              <path d="M32 36h40M32 47h56M32 58h30" />
            </g>
            <path class="mail__front" d="M8 34 60 66l52-32v50a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" />
            <path class="mail__fold" d="m10 89 42-29M110 89 68 60" />
          </svg>
          <svg v-else class="channel__sign" viewBox="0 0 24 24" aria-hidden="true">
            <use :href="`#pip-${channel.id}`" />
          </svg>

          <a
            class="channel__link"
            :href="channel.href"
            :target="channel.id === 'email' ? undefined : '_blank'"
            :rel="channel.id === 'email' ? undefined : 'noopener noreferrer'"
          >
            <span class="channel__name">{{ channel.name }}</span>
            <span class="channel__address">{{ channel.address }}</span>
            <span class="channel__action">
              {{ channel.action }} <span aria-hidden="true">{{ channel.id === 'email' ? '→' : '↗' }}</span>
              <span v-if="channel.id !== 'email'" class="visually-hidden">({{ t('contactPage.newTab') }})</span>
            </span>
          </a>

          <button v-if="channel.id === 'email'" type="button" class="channel__copy" @click="copy">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path v-if="state === 'copied'" d="m4 10.5 4 4 8-9" />
              <path v-else d="M7 7V3.5h9.5V13H13M3.5 7H13v9.5H3.5z" />
            </svg>
            {{ copyLabel }}
          </button>
        </div>
        <template v-if="channel.id === 'email'">
          <span v-for="n in 14" :key="n" class="channel__spark" :style="{ '--spark': n % 7 }" aria-hidden="true"></span>
          <span class="visually-hidden" role="status">{{ state === 'idle' ? '' : copyLabel }}</span>
        </template>
      </li>
    </ul>

    <svg class="visually-hidden" aria-hidden="true">
      <symbol id="pip-email" viewBox="0 0 24 24">
        <path d="M2 5.5h20v13H2z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" />
        <path d="m3 6.5 9 7 9-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" />
      </symbol>
      <symbol id="pip-github" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.55v-2.15c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.13v3.18c0 .31.21.66.8.55A11.5 11.5 0 0 0 12 .5z"
        />
      </symbol>
      <symbol id="pip-linkedin" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM2.8 9.9h4.35V22H2.8zM9.7 9.9h4.17v1.65h.06c.58-1.04 2-2.05 4.12-2.05 4.4 0 5.2 2.75 5.2 6.33V22H18.9v-5.47c0-1.3-.03-2.98-1.9-2.98-1.91 0-2.2 1.42-2.2 2.89V22H9.7z"
        />
      </symbol>
    </svg>
  </div>
</template>

<style scoped>
.channels {
  display: grid;
  gap: var(--space-3);
}

.channel {
  --face: var(--cyan);
  --ink: #04171a;
  position: relative;
  perspective: 1000px;
}

.channel--github,
.channel--linkedin {
  --face: #14414a;
  --ink: var(--text);
}

.channel__card {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-2) var(--space-4);
  align-items: center;
  height: 100%;
  padding: var(--space-4);
  border-radius: 18px;
  background: linear-gradient(150deg, rgba(255, 255, 255, 0.12), transparent 42%) var(--face);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.14) inset,
    0 18px 34px -16px rgba(1, 10, 12, 0.95);
  color: var(--ink);
}

.channel__pip {
  display: none;
}

.channel__sign {
  width: 46px;
  height: 46px;
  overflow: visible;
}

.mail__back {
  fill: #0d5f5a;
}

.mail__letter {
  fill: #fff;
  stroke: #9ed7ce;
  stroke-width: 4;
  stroke-linecap: round;
  transition: transform 520ms var(--ease-out);
}

.mail__letter rect {
  stroke: none;
}

.mail__front {
  fill: #0a3f42;
}

.mail__fold {
  fill: none;
  stroke: #2a7f7c;
  stroke-width: 2.5;
  stroke-linecap: round;
}

.channel__link {
  display: grid;
  color: inherit;
  text-decoration: none;
  line-height: 1.25;
}

/* The whole card opens the channel. */
.channel__link::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 18px;
}

.channel__link:focus-visible {
  outline: none;
}

.channel__link:focus-visible::after {
  outline: 3px solid #fff;
  outline-offset: 3px;
}

.channel__name {
  font-size: 1.6rem;
  font-weight: 760;
  font-stretch: 112%;
  letter-spacing: -0.03em;
  line-height: 1.1;
}

.channel__address {
  font-weight: 600;
  overflow-wrap: anywhere;
}

.channel__action {
  display: none;
}

.channel__copy {
  position: relative;
  grid-column: 1 / -1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 46px;
  padding-inline: var(--space-4);
  border: 0;
  border-radius: 12px;
  background-color: #06282c;
  cursor: pointer;
  font-weight: 700;
  color: #fff;
  transition:
    background-color var(--transition),
    transform 420ms var(--ease-out);
}

/* The card itself is cyan, so the ring is dark here. */
.channel__copy:focus-visible {
  outline: 3px solid #05191c;
  outline-offset: 3px;
}

.channel__copy:hover {
  background-color: #0d444a;
}

.channel__copy:active {
  transform: scale(0.96);
}

.channel__copy svg {
  width: 18px;
  fill: none;
  stroke: var(--cyan-bright);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.channel__spark {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 3;
  width: 30px;
  height: 30px;
  margin: -15px;
  opacity: 0;
  pointer-events: none;
  clip-path: polygon(50% 0, 82% 50%, 50% 100%, 18% 50%);
  background-color: color-mix(in oklab, var(--cyan-bright), white calc(var(--spark) * 8%));
}

/* Upright cards, held like a hand ------------------------------------ */

@media (min-width: 620px) {
  .channels {
    grid-template-columns: 1.24fr 1fr 1fr;
    gap: 0;
  }

  .channel {
    container-type: inline-size;
    transform: rotate(-1.5deg);
    transition: transform 460ms var(--ease-out);
  }

  .channel--github {
    transform: translate(-1%, 3px);
  }

  .channel--linkedin {
    transform: translate(-2%, 8px) rotate(1.5deg);
  }

  .channel:hover,
  .channel:focus-within {
    z-index: 2;
    transform: translateY(-10px);
  }

  /* Keeps the card under the pointer while it lifts. */
  .channel:hover::after {
    content: '';
    position: absolute;
    inset: 100% 0 -26px;
  }

  .channel:hover .mail__letter,
  .channel:focus-within .mail__letter {
    transform: translateY(-10px);
  }

  .channel__card {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto 1fr auto;
    gap: var(--space-3);
    min-height: 292px;
    padding: var(--space-4) var(--space-4) var(--space-4) var(--space-5);
  }

  .channel__pip {
    display: block;
    width: 22px;
    margin-left: -6px;
  }

  .channel__sign {
    align-self: center;
    justify-self: center;
    width: min(56cqw, 118px);
    height: auto;
  }

  .channel__address {
    font-size: clamp(0.8rem, 6.1cqw, 0.92rem);
  }

  .channel__action {
    display: block;
    margin-top: var(--space-2);
    font-size: var(--text-sm);
    font-weight: 750;
    text-decoration: underline;
    text-underline-offset: 0.25em;
  }

  .channel__copy {
    margin-left: -8px;
  }
}
</style>
