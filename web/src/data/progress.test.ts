import { describe, expect, it } from 'vitest'
import { CUPS } from './cups'
import { progressOf } from './progress'

const teas = (count: number) => Array.from({ length: count }, (_, i) => ({ ...CUPS[0], name: `Чай ${i}` }))

describe('progressOf', () => {
  it('counts different teas, not sessions', () => {
    const p = progressOf([...teas(2), ...teas(2)])

    expect([p.teas, p.level, p.next]).toEqual([2, 'Первые заварки', { name: 'Любопытный', left: 1 }])
  })

  it('moves to the next level at its border and stops at the last one', () => {
    expect([progressOf(teas(3)).level, progressOf(teas(3)).share]).toEqual(['Любопытный', 0])
    expect([progressOf(teas(60)).next, progressOf(teas(60)).share]).toEqual([null, 1])
  })
})
