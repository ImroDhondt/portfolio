<script setup lang="ts">
import { featuredProjects } from '@/data/projects'
import { archiveEntry } from '@/data/archive'

/** Today: projects come out of the laptop as cards. */
const base = import.meta.env.BASE_URL
const cards = featuredProjects.slice(1, 6)
</script>

<template>
  <svg viewBox="0 0 360 250" aria-hidden="true">
    <defs>
      <linearGradient id="s3-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0a5a5c" />
        <stop offset="1" stop-color="#25a89b" />
      </linearGradient>
      <linearGradient id="s3-screen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#12343f" />
        <stop offset="1" stop-color="#061a22" />
      </linearGradient>
      <linearGradient id="s3-light" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#b6fff5" stop-opacity=".8" />
        <stop offset="1" stop-color="#b6fff5" stop-opacity="0" />
      </linearGradient>
      <clipPath id="s3-card"><rect x="-24" y="-34" width="48" height="68" rx="5" /></clipPath>
    </defs>
    <path fill="url(#s3-wall)" d="M0 0h360v250H0z" />
    <g fill="#d7fff9" opacity=".1"><path d="M180 130 60 0h52zM180 130 150 0h50zM180 130 250 0h52zM180 130 360 20v52zM180 130 0 20v52z" /></g>
    <path fill="#0b4146" d="M0 204h360v46H0z" /><path fill="#1b7a78" d="M0 204h360v8H0z" />
    <!-- Laptop. -->
    <rect x="86" y="92" width="188" height="118" rx="9" fill="#a9bcc2" /><rect x="90" y="96" width="180" height="110" rx="6" fill="#172b33" />
    <path fill="url(#s3-screen)" d="M96 102h168v98H96z" />
    <g stroke-width="4" stroke-linecap="round">
      <path stroke="#ff8fa3" d="M106 144h22M118 168h18" /><path stroke="#7de8ff" d="M136 144h38M144 168h30" /><path stroke="#ffd27a" d="M112 156h30M112 180h44" /><path stroke="#8df5c5" d="M150 156h46M106 192h14" />
      <path stroke="#c7b4ff" d="M208 144h40M216 168h32M208 180h22" /><path stroke="#51e3d1" d="M208 156h26M216 192h26" />
    </g>
    <path fill="url(#s3-light)" d="M96 140 40 20h280l-56 120z" opacity=".6" />
    <!-- Cards. -->
    <g v-for="(project, i) in cards" :key="project.slug" :transform="`translate(${180 + (i - 2) * 53} ${64 + (i - 2) ** 2 * 7}) rotate(${(i - 2) * 11})`">
      <rect x="-27" y="-37" width="54" height="74" rx="7" fill="#06262b" />
      <image :href="`${base}art/${project.slug}/small.webp`" x="-62" y="-35" width="124" height="70" preserveAspectRatio="xMidYMid slice" clip-path="url(#s3-card)" />
      <rect x="-25" y="-35" width="50" height="70" rx="6" fill="none" :stroke="archiveEntry(project.slug).hue" stroke-width="3" />
    </g>
    <path fill="#dfe9ec" d="M64 210h232l14 14H50z" /><path fill="#90a5ac" d="M50 224h260c0 6-4 9-10 9H60c-6 0-10-3-10-9z" />
    <path fill="#172b33" d="M92 213h176l5 6H87z" /><path fill="#a9bcc2" d="M152 220h56l2 3h-60z" />
    <!-- Mug. -->
    <path fill="none" stroke="#ffc45c" stroke-width="5" d="M334 200c12-2 12 18-2 18" /><path fill="#ffc45c" d="M306 190h28v32c0 5-3 8-8 8h-12c-5 0-8-3-8-8z" /><path fill="#8c4c1f" d="M309 190h22v4h-22z" /><path fill="#0b4146" d="m320 202 5 7-5 7-5-7z" />
  </svg>
</template>
