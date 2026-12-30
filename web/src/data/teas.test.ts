import { describe, expect, it } from 'vitest'
import { CUPS } from './cups'
import { sharedRatings, teasOf } from './teas'

const about = CUPS[0].about

describe('teasOf', () => {
  it('joins the catalog with the diary by name, ignoring case', () => {
    const cups = [{ ...CUPS[0], name: 'сенча', score: 6, friends: [] }]
    const teas = teasOf(cups, [
      { name: 'Сенча', type: 'Зелёный', about, pending: false },
      { name: 'Белый', type: 'Белый', about, pending: false },
    ])

    expect(teas.map((t) => [t.name, t.count, t.rating])).toEqual([
      ['Сенча', 1, 6],
      ['Белый', 0, null],
    ])
  })

  it('counts a friend once, however often the user drank the tea', () => {
    const friends = [{ id: 7, name: 'Аня', score: 10, color: '' }]
    const cups = [
      { ...CUPS[0], id: 'new', score: null, friends },
      { ...CUPS[0], id: 'old', score: 4, friends },
      { ...CUPS[0], id: 'older', score: 4, friends },
    ]

    expect(teasOf(cups, [])[0].rating).toBe(6)
    expect(sharedRatings(cups).map((s) => [s.cup.id, s.mine, s.friend.score])).toEqual([['old', 4, 10]])
  })

  it('averages every score given and skips a missing one', () => {
    const cups = [{ ...CUPS[0], score: null, friends: [{ name: 'Аня', score: 7, color: '' }, { name: 'Макс', score: 10, color: '' }] }]

    expect(teasOf(cups, [])[0].rating).toBe(8.5)
  })
})
