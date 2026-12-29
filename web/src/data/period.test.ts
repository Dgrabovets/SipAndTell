import { describe, expect, it } from 'vitest'
import { CUPS } from './cups'
import { bestFor, otherTeas } from './effects'
import { plural } from './format'
import { trayOf, within } from './period'

const TODAY = new Date(2026, 11, 24, 15)
const cupOn = (date: Date, id = '') => ({ ...CUPS[0], id, date })

describe('periods', () => {
  // The first and the last day of two weeks, the day before them, and another month. Newest first, as in the store.
  const cups = [cupOn(new Date(2026, 11, 24, 23), 'a'), cupOn(new Date(2026, 11, 11, 0, 5), 'b'), cupOn(new Date(2026, 11, 10, 23), 'c'), cupOn(new Date(2025, 0, 1), 'd')]

  it('includes the edge days and nothing older', () => {
    expect([within(cups, 'fortnight', TODAY).length, within(cups, 'month', TODAY).length, within(cups, 'all', TODAY).length]).toEqual([2, 3, 4])
  })

  it('puts every session into one line, newest line first, oldest cup first', () => {
    const lines = (period: 'month' | 'all') => trayOf(within(cups, period, TODAY), period, TODAY).map((l) => [l.label, l.cups.map((c) => c.id).join('')])

    expect(lines('month')).toEqual([['С 21 декабря', 'a'], ['С 7 декабря', 'cb']])
    expect(lines('all')).toEqual([['Декабрь', 'cba'], ['Январь 2025', 'd']])
  })
})

describe('teas by effect', () => {
  const mark = (id: string, name: string, first: number) => ({ ...CUPS[0], id, name, effects: { Ты: [first, 0, 0, 0, 0, 0, 0] } })

  it('lists every other marked tea once, averaged over its sessions', () => {
    const teas = otherTeas([mark('1', 'Сенча', 1), mark('2', 'сенча', 0.5), mark('3', 'Габа', 1), mark('4', 'Пустой', 0)], 'габа')
    expect(teas.map((t) => [t.name, t.values[0]])).toEqual([['Сенча', 0.75]])
  })

  it('names the strongest tea for a wish and skips wishes nothing answers', () => {
    expect(bestFor([mark('1', 'Сенча', 0.6), mark('2', 'Габа', 0.9), mark('3', 'Слабый', 0.2)]).map((b) => [b.wish, b.tea.name])).toEqual([['Взбодриться', 'Габа']])
    expect(bestFor([mark('3', 'Слабый', 0.2)])).toEqual([])
  })
})

describe('plural', () => {
  it('follows Russian word forms', () => {
    expect([1, 2, 5, 11, 21].map((n) => plural(n, 'чаепитие', 'чаепития', 'чаепитий'))).toEqual(['чаепитие', 'чаепития', 'чаепитий', 'чаепитий', 'чаепитие'])
  })
})
