import { describe, expect, it } from 'vitest'
import { dayKey, dayTitle, weeksOfMonth } from './days'

// Wednesday, 18 November 2026.
const now = new Date(2026, 10, 18, 12)
const day = (month: number, date: number) => new Date(2026, month, date, 23)

describe('dayTitle', () => {
  it.each([
    [day(10, 18), 'Сегодня'],
    [day(10, 17), 'Вчера'],
    [day(10, 16), '16 ноября, понедельник'],
    [day(10, 12), '12 ноября, четверг'],
    [day(10, 11), '11 ноября'],
    [new Date(2025, 10, 8), '8 ноября 2025'],
  ])('%s is "%s"', (date, title) => {
    expect(dayTitle(date, now)).toBe(title)
  })
})

describe('dayKey', () => {
  it('uses the local date with leading zeros', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})

describe('weeksOfMonth', () => {
  it('covers the month with whole weeks', () => {
    // February 2027 starts on Monday and has 28 days, November 2026 starts on Sunday.
    expect(weeksOfMonth(2027, 1)).toHaveLength(4)
    const november = weeksOfMonth(2026, 10)
    expect([november.length, dayKey(november[0][0]), dayKey(november.at(-1)!.at(-1)!)]).toEqual([6, '2026-10-26', '2026-12-06'])
  })
})
