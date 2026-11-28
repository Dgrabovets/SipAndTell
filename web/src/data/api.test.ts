import { describe, expect, it, vi } from 'vitest'
import { toCup, type EveningDto } from './api'

// The Telegram SDK needs a browser window, the mapping under test does not need Telegram.
vi.mock('../telegram', () => ({ webApp: {} }))

const dto: EveningDto = {
  id: 'a1',
  teaName: 'Сенча',
  teaType: 'Green',
  about: null,
  score: null,
  place: 'Work',
  time: 'Morning',
  mood: [0, 0, 0, 0, 0, 0, 0, 0],
  effects: [1, 0, 0, 0, 0, 0, 0],
  review: '',
  photos: [],
  drankAt: '2026-11-20T08:00:00+00:00',
  friends: [
    { userId: 7, name: 'Аня', score: 8, effects: [0, 1, 0, 0, 0, 0, 0] },
    { userId: 9, name: 'Аня', score: null, effects: [0, 0, 1, 0, 0, 0, 0] },
  ],
}

describe('toCup', () => {
  const cup = toCup(dto)

  it('translates server enums and keeps a missing score', () => {
    expect([cup.type, cup.place, cup.time, cup.score]).toEqual(['Зелёный', 'work', 'morning', null])
    expect(cup.about.origin).toBe('')
  })

  it('does not let a friend named like the user replace the own effects', () => {
    const own = toCup({ ...dto, friends: [{ userId: 7, name: 'Ты', score: 8, effects: [0, 1, 0, 0, 0, 0, 0] }] })
    expect(Object.keys(own.effects)).toEqual(['Ты', 'Ты 2'])
    expect(own.effects['Ты']).toEqual(dto.effects)
  })

  it('keeps namesakes apart and lists only friends who rated', () => {
    expect(cup.friends.map((f) => [f.id, f.name, f.score])).toEqual([[7, 'Аня', 8]])
    expect(Object.keys(cup.effects)).toEqual(['Ты', 'Аня', 'Аня 2'])
  })
})
