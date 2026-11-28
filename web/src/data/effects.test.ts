import { describe, expect, it } from 'vitest'
import { CUPS, type Cup } from './cups'
import { shareText, teaEffects } from './effects'

const only = (axis: number, strength: number) => [0, 1, 2, 3, 4, 5, 6].map((i) => (i === axis ? strength : 0))
const none = [0, 0, 0, 0, 0, 0, 0]

describe('teaEffects', () => {
  it('averages marked sessions and takes each friend once, from the newest', () => {
    const sessions: Cup[] = [
      { ...CUPS[0], effects: { Ты: only(0, 0.8), Аня: only(2, 1) } },
      { ...CUPS[0], effects: { Ты: only(0, 0.4), Аня: only(2, 0.2) } },
      { ...CUPS[0], effects: { Ты: none } },
    ]
    const { mine, friends } = teaEffects(sessions)

    expect(mine![0]).toBeCloseTo(0.6)
    expect(friends![2]).toBe(1)
    expect(teaEffects([sessions[2]])).toEqual({ mine: null, friends: null })
  })
})

describe('shareText', () => {
  it('names the noticeable effects, the strongest first', () => {
    const effects = { Ты: [0.6, 0, 0.9, 0.2, 0, 0, 0] }

    expect(shareText({ ...CUPS[0], name: 'Сенча', score: 8, review: 'Свежо', effects })).toBe('Пил Сенча, 8 из 10. Эффект: согрел, взбодрил. Свежо')
    expect(shareText({ ...CUPS[0], name: 'Сенча', score: null, review: '', effects: { Ты: none } })).toBe('Пил Сенча.')
  })
})
