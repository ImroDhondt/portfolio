/** Where the subject stands in each project's picture, 0 to 1 from the left. */
const subjects: Record<string, number> = {
  adria: 0.5,
  'edge-case': 0.52,
  'freeze-or-sneeze': 0.51,
  'ghost-haunter-incremental': 0.35,
  howestprime: 0.49,
  'keepers-of-conflict': 0.5,
  'qhse-platform': 0.5,
}

export function subjectX(slug: string): number {
  return subjects[slug] ?? 0.5
}

export function artUrl(slug: string, file: string): string {
  return `${import.meta.env.BASE_URL}art/${slug}/${file}.webp`
}
