import type { Localized } from '@/types/content'

/**
 * Presentation metadata for the project archive.
 *
 * Project facts live in `data/projects`. This file only decides how each
 * project is filed and drawn: a kind label and a colour, shown with
 * its art from `public/art`.
 */
export type ArchiveVariant = 'feature' | 'wide' | 'tall' | 'compact'

export interface ArchiveEntry {
  kind: Localized
  /** CSS custom property holding the motif hue. */
  hue: string
  /** Short form of the project role, shown on compact archive cards. */
  roleLabel?: Localized
}

const entries: Record<string, ArchiveEntry> = {
  'qhse-platform': {
    kind: { en: 'System platform', nl: 'Systeemplatform' },
      hue: 'var(--motif-qhse)',
  },
  howestprime: {
    kind: { en: 'Distributed system', nl: 'Gedistribueerd systeem' },
      hue: 'var(--motif-howestprime)',
  },
  'freeze-or-sneeze': {
    kind: { en: 'Android game', nl: 'Android-game' },
      hue: 'var(--motif-freeze)',
  },
  'edge-case': {
    kind: { en: 'Developer trivia game', nl: 'Trivia-game voor developers' },
      hue: 'var(--motif-edge)',
    roleLabel: { en: 'Interface and animation', nl: 'Interface en animatie' },
  },
  'keepers-of-conflict': {
    kind: { en: 'Unity card game', nl: 'Unity-kaartgame' },
      hue: 'var(--motif-keepers)',
    roleLabel: { en: 'Final school project', nl: 'Eindproject op school' },
  },
  adria: {
    kind: { en: 'Team platform', nl: 'Teamplatform' },
      hue: 'var(--motif-adria)',
    roleLabel: { en: 'Primary frontend contributor', nl: 'Voornaamste frontendbijdrager' },
  },
  'ghost-haunter-incremental': {
    kind: { en: 'Learning project', nl: 'Leerproject' },
      hue: 'var(--motif-ghost)',
  },
}

const fallback: ArchiveEntry = {
  kind: { en: 'Project', nl: 'Project' },
  hue: 'var(--cyan)',
}

export function archiveEntry(slug: string): ArchiveEntry {
  return entries[slug] ?? fallback
}
