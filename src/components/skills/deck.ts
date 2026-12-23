import { findProject } from '@/data/projects'
import { SKILL_GROUPS, SKILL_LEVELS, type Skill, type SkillGroup, type SkillLevel } from '@/types/content'

export const ARRANGEMENTS = ['suit', 'level', 'name'] as const

export interface DeckState {
  by: (typeof ARRANGEMENTS)[number]
  suit: SkillGroup | null
  level: SkillLevel | null
  project: string | null
  query: string
}

/** A stretch of table with one or more overlapping piles on it. */
export interface TableSection {
  key: string
  suit?: SkillGroup
  level?: SkillLevel
  count: number
  piles: Skill[][]
}

const plain = (value: string) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

/** `label` turns a translation key into text, so visitors can search in their own language. */
export function pickSkills(skills: Skill[], state: DeckState, label: (key: string) => string): Skill[] {
  const words = plain(state.query).split(/\s+/).filter(Boolean)
  return skills.filter((skill) => {
    if (state.suit && skill.group !== state.suit) return false
    if (state.level && skill.level !== state.level) return false
    if (state.project && !skill.evidence.includes(state.project)) return false
    if (!words.length) return true
    const card = plain(
      [
        skill.name,
        label(`skills.group.${skill.group}`),
        label(`skills.level.${skill.level}`),
        ...skill.evidence.map((slug) => findProject(slug)?.title ?? slug),
      ].join(' '),
    )
    return words.every((word) => card.includes(word))
  })
}

const byStrength = (a: Skill, b: Skill) => SKILL_LEVELS.indexOf(a.level) - SKILL_LEVELS.indexOf(b.level)

/** Splits cards over at most `columns` piles of nearly equal height, top to bottom. */
function split(cards: Skill[], columns: number): Skill[][] {
  const piles: Skill[][] = []
  const count = Math.min(columns, cards.length)
  let from = 0
  for (let i = 0; i < count; i++) {
    const size = Math.ceil((cards.length - from) / (count - i))
    piles.push(cards.slice(from, from + size))
    from += size
  }
  return piles
}

export function layTable(cards: Skill[], by: DeckState['by'], columns: number): TableSection[] {
  if (by === 'suit') {
    const sections = SKILL_GROUPS.map((suit) => {
      const pile = cards.filter((card) => card.group === suit).sort(byStrength)
      return { key: suit, suit, count: pile.length, piles: [pile] }
    }).filter((section) => section.count > 0)
    // One suit on its own gets the whole width of the table.
    if (sections.length === 1) sections[0]!.piles = split(sections[0]!.piles[0]!, columns)
    return sections
  }
  if (by === 'level') {
    return SKILL_LEVELS.map((level) => {
      const pile = cards.filter((card) => card.level === level)
      return { key: level, level, count: pile.length, piles: split(pile, columns) }
    }).filter((section) => section.count > 0)
  }
  const sorted = [...cards].sort((a, b) => a.name.localeCompare(b.name))
  return sorted.length ? [{ key: 'all', count: sorted.length, piles: split(sorted, columns) }] : []
}
