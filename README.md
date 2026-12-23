# Portfolio — Imro Dhondt

Personal portfolio built with Vue 3, TypeScript and Vite. The home page deals the
projects as a hand of 3D cards. Bilingual (English and Dutch), and deployed as a static site to GitHub Pages.

## Commands

```bash
npm install      # install dependencies
npm run dev      # development server on http://localhost:5173
npm run build    # type check, production build, then the post-build step
npm run preview  # serve the production build locally
npm test         # run the content and filter tests
npm run typecheck
```

## Structure

```
src/
├── assets/styles/     tokens.css (design tokens) and base.css (reset, shared classes)
├── components/        layout, navigation, common, project, notes, hand, magic
├── composables/       useLocale, useSeo, useProjectFilters, useNoteFilters
├── three/             the 3D hand of cards and the stage that moves the project art (three.js)
├── sketches/          the playable Edge Case drop (p5.js)
├── directives/        v-reveal (GSAP ScrollTrigger) and v-spotlight
├── data/              profile, capabilities, skills, tech registry, projects/, notes/
├── i18n/              en.json, nl.json and the vue-i18n setup
├── router/            locale-prefixed routes
├── types/content.ts   the content model
└── views/             one view per route
scripts/postbuild.mjs  writes dist/404.html and dist/sitemap.xml
tests/                 content rules and filter behaviour
```

## Motion and 3D

| Tool | Where |
|---|---|
| three.js | `three/hand.ts` draws the hand of cards; `three/artStage.ts` gives the project art depth on cards and pages through `ArtScene.vue` |
| p5.js | `sketches/drop.ts`, a playable round of Edge Case |
| GSAP | dealing the cards, the name in the hero, scroll entrances |
| Motion (`motion-v`) | page changes, navigation pill, filter layout, buttons |
| Magic UI | Magic Card. Magic UI is React only, so this is a small Vue version: `v-spotlight` and `.spotlight` in `base.css` |

- three.js and p5.js load on demand, and drawing stops when a canvas is off screen.
- Without WebGL the same art is shown as plain pictures. With reduced motion everything is still.
- The canvases are decoration. The same content is always there as real text and links.

## How content works

All visitor-facing content lives in `src/data`, not in components.

- **UI chrome** (navigation, buttons, filter labels) lives in `src/i18n/en.json` and `nl.json`.
- **Content** (project text, notes, skills) lives in typed data files, where every string is a
  `Localized` record: `{ en: '…', nl: '…' }`. A missing Dutch string is a compile error, which is
  what keeps the two languages in step.

### Adding a project

1. Create `src/data/projects/<slug>.ts` exporting a `Project`.
2. Register it in `src/data/projects/index.ts`.
3. Use only technology labels that exist in `src/data/tech.ts`, or add the label there first.
4. Fill in `evidence`. `limitations` may not be empty — a test enforces it.
5. Add an entry in `src/data/archive.ts`, a story in `src/data/story.ts`, its art in
   `public/art/<slug>/` and the slug in `scripts/postbuild.mjs`. A test checks these.

### Adding a note

1. Create `src/data/notes/<slug>.ts` exporting a `Note`.
2. Register it in `src/data/notes/index.ts`.

The notes section is **built but not published**. Its routes, views and components exist and work,
but `NOTES` is deliberately absent from the navigation, the home page and the sitemap because there
is no real content yet. To publish it:

1. Write real notes in `src/data/notes/` and remove `about-these-notes.ts`.
2. Re-add the `notes` entry to `links` in `src/components/navigation/MainNav.vue`.
3. Re-add a recent-notes section to `HomeView.vue` and `/notes` paths to `scripts/postbuild.mjs`.

## Honesty rules

The brief for this site requires that nothing is overstated, so several of those rules are
enforced by tests in `tests/content.spec.ts` rather than left to memory:

- Every project must list its limitations, in both languages.
- Team work is labelled as team work, and Adria names explicitly what is not Imro's work.
- Skills above "familiar" must link to at least one project as evidence.
- No percentages anywhere in the skills data.
- Specific forbidden claims are asserted against: no Google Play release for Freeze or Sneeze, no
  production authentication for Howestprime, no frontend tests for Adria, no CI/CD for the QHSE
  platform, no verified production cloud deployment, no real-world QHSE validation.

If one of those facts changes, update the data **and** the corresponding test.

## Imagery

Each project has one artwork in `public/art/<slug>/`, modelled and rendered in Blender by the scripts
in `scripts/art/` (no image generators). They use what the projects themselves offer: Dr Sprout is the mascot of Freeze or
Sneeze, the bug and the depth colours come from Edge Case, and the Ghost Haunter house is built from
the game's own map file. The other scenes are illustrations of the idea and never imitate a screen.

The card on the about page shows the figures of all seven projects on one desk (`scripts/art/desk.py`).

Real screenshots live in `public/shots/<slug>/` and are listed under `shots` in `src/data/story.ts`.
Check the sharing permissions before adding more: the QHSE platform is marked confidential.

## Deployment

`.github/workflows/deploy.yml` type checks, tests, builds and publishes to GitHub Pages on every
push to `main`.

The custom domain is `imrodhondt.be`, pinned by `public/CNAME`, which Vite copies to `dist/CNAME`
on every build. Set Settings → Pages → Source to "GitHub Actions", and point the DNS records for
`imrodhondt.be` at GitHub Pages.

`scripts/postbuild.mjs` writes `dist/sitemap.xml` for `https://imrodhondt.be`. Set a `SITE_URL`
environment variable only when building for a different host.

Routing uses history mode, so `dist/404.html` is a copy of `index.html`; GitHub Pages serves it for
deep links such as `/en/projects/howestprime`.

## Before publishing

- The QHSE platform is for internal company use. There is deliberately no public instance, demo
  URL or repository link, and a test asserts that `links` stays empty and `confidential` stays
  `true`.
- Adria's repository is private, so it is not linked. Its configuration credentials are noted as a
  limitation rather than a public exposure.
- Ghost Haunter Incremental has no public link yet. Add one to `links.live` once the game is
  playable.

## Accessibility and motion

Semantic landmarks, a skip link, one `h1` per page, visible focus rings, `aria-pressed` filter
buttons, a live region announcing result counts, and a full `prefers-reduced-motion` override in
`base.css`. Status is always carried by text, never by colour alone.

Fonts (Archivo and JetBrains Mono) are self-hosted through Fontsource, so the site makes no
third-party requests.
