import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { projects } from '@/data/projects'
import { DEMO_ANSWERS, DEMO_TIERS, dropDuration, dropPosition } from '@/data/edgeCaseDemo'
import { archiveEntry } from '@/data/archive'
import { findStory } from '@/data/story'

const ART_FILES = ['full', 'wide', 'wide-hero', 'small', 'small-hero', 'card', 'card-hero', 'card-full', 'card-pop', 'depth', 'hand-en', 'hand-nl']

describe('project presentation', () => {
  it('gives every project its art, an archive entry and a static route', () => {
    const postbuild = readFileSync('scripts/postbuild.mjs', 'utf8')
    for (const { slug } of projects) {
      for (const file of ART_FILES) {
        expect(existsSync(`public/art/${slug}/${file}.webp`), `${slug} has no ${file}.webp`).toBe(true)
      }
      expect(archiveEntry(slug).kind.en, `${slug} has no archive entry`).not.toBe('Project')
      expect(postbuild, `${slug} is not pre-rendered`).toContain(`'${slug}'`)
    }
  })

  it('has a file and a size for every screenshot', () => {
    for (const { slug, title, summary } of projects) {
      for (const shot of findStory(slug, title, summary).shots ?? []) {
        expect(existsSync(`public/${shot.src.replace(/^\//, '')}`), `${slug}: ${shot.src} is missing`).toBe(true)
        expect(shot.width * shot.height).toBeGreaterThan(0)
      }
    }
  })
})

describe('Edge Case drop', () => {
  it('has one answer per tier', () => {
    expect(DEMO_ANSWERS.map((answer) => answer.depth).sort()).toEqual(DEMO_TIERS.map((_, i) => i + 1))
  })

  it('only moves down and stops exactly in the right layer', () => {
    let last = 0
    for (let ms = 0; ms <= dropDuration(6) + 100; ms += 16) {
      const position = dropPosition(ms, 6)
      expect(position).toBeGreaterThanOrEqual(last)
      last = position
    }
    expect(last).toBe(6)
    expect(dropPosition(60_000, 2)).toBe(2)
  })
})
