import type { Cup } from './cups'

/** Levels by the number of different teas tried. */
export const LEVELS = [
  { from: 0, name: 'Первые заварки' },
  { from: 3, name: 'Любопытный' },
  { from: 10, name: 'Знаток' },
  { from: 25, name: 'Хранитель чайника' },
  { from: 50, name: 'Мастер чаепитий' },
]

/** What the person has tried: different teas, tea types, the level and the way to the next one. */
export function progressOf(cups: Cup[]) {
  const teas = new Set(cups.map((c) => c.name.toLowerCase())).size
  const index = LEVELS.filter((level) => level.from <= teas).length - 1
  const level = LEVELS[index]
  const next = LEVELS[index + 1]
  return {
    teas,
    types: new Set(cups.map((c) => c.type)),
    level: level.name,
    next: next ? { name: next.name, left: next.from - teas } : null,
    /** Part of the way to the next level, from 0 to 1. */
    share: next ? (teas - level.from) / (next.from - level.from) : 1,
  }
}
