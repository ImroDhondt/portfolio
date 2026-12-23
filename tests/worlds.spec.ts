import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { projects } from '@/data/projects'
import { DEMO_ANSWERS, DEMO_TIERS, dropDuration, dropPosition } from '@/data/edgeCaseDemo'
import { archiveEntry } from '@/data/archive'
import { buildWorld, hasWorld, palettes } from '@/three/worlds'

describe('project presentation', () => {
  it('gives every project a world, a palette, an archive entry and a static route', () => {
    const postbuild = readFileSync('scripts/postbuild.mjs', 'utf8')
    for (const { slug } of projects) {
      expect(hasWorld(slug), `${slug} has no world`).toBe(true)
      expect(palettes[slug], `${slug} has no palette`).toBeDefined()
      expect(archiveEntry(slug).kind.en, `${slug} has no archive entry`).not.toBe('Project')
      expect(postbuild, `${slug} is not pre-rendered`).toContain(`'${slug}'`)
    }
  })

  it('builds and animates every world', () => {
    for (const { slug } of projects) {
      const world = buildWorld(slug)
      expect(() => world.update(12.3, 1)).not.toThrow()
      expect(world.hero.children.length).toBeGreaterThan(0)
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
