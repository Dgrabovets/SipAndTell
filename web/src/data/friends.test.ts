import { describe, expect, it, vi } from 'vitest'
import { CUPS } from './cups'
import { friendRows, verdict } from './friends'

vi.mock('../telegram', () => ({ webApp: {} }))

const cup = (name: string, score: number | null, theirs: number) => ({ ...CUPS[0], id: name, name, score, friends: [{ id: 7, name: 'Аня', score: theirs, color: '' }] })

describe('friendRows', () => {
  it('lists a friend without shared teas and pairs only teas both rated', () => {
    const [anya, max] = friendRows([cup('Сенча', 6, 9), cup('Габа', null, 5)], [{ id: 7, firstName: 'Аня' }, { id: 8, firstName: 'Макс' }])

    expect(anya.pairs.map((p) => [p.cup.name, p.mine, p.theirs])).toEqual([['Сенча', 6, 9]])
    expect([verdict(anya), verdict(max)]).toEqual(['Аня щедрее в среднем на 3,0', 'Пока нет чая, который оценили вы оба'])
  })
})
