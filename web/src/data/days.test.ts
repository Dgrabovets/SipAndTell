import { describe, expect, it } from 'vitest'
import { dayGroup, dayKey } from './days'

// Wednesday, 18 November 2026.
const now = new Date(2026, 10, 18, 12)
const day = (month: number, date: number) => new Date(2026, month, date, 23)

describe('dayGroup', () => {
  it.each([
    [day(10, 18), 'Сегодня'],
    [day(10, 17), 'Вчера'],
    [day(10, 16), 'На этой неделе'],
    [day(10, 15), 'На прошлой неделе'],
    [day(10, 9), 'На прошлой неделе'],
    [day(10, 8), 'Ноябрь'],
    [day(9, 28), 'Октябрь'],
    [new Date(2025, 10, 8), 'Ноябрь 2025'],
  ])('%s belongs to %s', (date, label) => {
    expect(dayGroup(date, now)).toBe(label)
  })
})

describe('dayKey', () => {
  it('uses the local date with leading zeros', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})
