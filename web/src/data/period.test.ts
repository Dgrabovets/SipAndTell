import { describe, expect, it } from 'vitest'
import { CUPS } from './cups'
import { otherTeas } from './effects'
import { plural } from './format'
import { columnsOf, countByType, within } from './period'

const TODAY = new Date(2026, 11, 24, 15)
const cupOn = (date: Date) => ({ ...CUPS[0], date })

describe('chart periods', () => {
  // The first and the last day of two weeks, the day before them, and the last month of the year chart.
  const cups = [cupOn(new Date(2026, 11, 24, 23)), cupOn(new Date(2026, 11, 11, 0, 5)), cupOn(new Date(2026, 11, 10, 23)), cupOn(new Date(2026, 0, 1))]

  it('includes the edge days and nothing older', () => {
    expect([within(cups, 'fortnight', TODAY).length, within(cups, 'month', TODAY).length, within(cups, 'all', TODAY).length]).toEqual([2, 3, 4])
  })

  it('puts every session of the period into one column', () => {
    const sizes = (period: 'fortnight' | 'month' | 'all') => columnsOf(cups, period, TODAY).map((c) => c.cups.length)
    expect([sizes('fortnight').length, sizes('fortnight')[0], sizes('fortnight').at(-1)]).toEqual([14, 1, 1])
    expect([sizes('month').length, sizes('month').reduce((a, b) => a + b)]).toEqual([30, 3])
    expect([sizes('all').length, sizes('all')[0], sizes('all').at(-1)]).toEqual([12, 1, 3])
    expect(countByType(cups)).toEqual([['Улун', 4]])
  })
})

describe('otherTeas', () => {
  it('lists every other marked tea once, averaged over its sessions', () => {
    const mark = (id: string, name: string, first: number) => ({ ...CUPS[0], id, name, effects: { Ты: [first, 0, 0, 0, 0, 0, 0] } })
    const teas = otherTeas([mark('1', 'Сенча', 1), mark('2', 'сенча', 0.5), mark('3', 'Габа', 1), mark('4', 'Пустой', 0)], 'габа')
    expect(teas.map((t) => [t.name, t.values[0]])).toEqual([['Сенча', 0.75]])
  })
})

describe('plural', () => {
  it('follows Russian word forms', () => {
    expect([1, 2, 5, 11, 21].map((n) => plural(n, 'чаепитие', 'чаепития', 'чаепитий'))).toEqual(['чаепитие', 'чаепития', 'чаепитий', 'чаепитий', 'чаепитие'])
  })
})
