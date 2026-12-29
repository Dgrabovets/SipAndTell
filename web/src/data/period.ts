import type { Cup } from './cups'
import { MONTHS, dayKey, longDay, mondayOf, startOfDay } from './days'

export type Period = 'fortnight' | 'month' | 'all'

export const PERIODS: { id: Period; label: string }[] = [
  { id: 'fortnight', label: 'Две недели' },
  { id: 'month', label: 'Месяц' },
  { id: 'all', label: 'Всё время' },
]

const DAYS = { fortnight: 14, month: 30 }

const daysBack = (today: Date, n: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - n)

/** Sessions that belong to the period, today included. */
export const within = (cups: Cup[], period: Period, today: Date): Cup[] => (period === 'all' ? cups : cups.filter((c) => +startOfDay(c.date) >= +daysBack(today, DAYS[period] - 1)))

/** One line of the tray: a week, or a month for the whole time. */
export interface TrayLine {
  key: string
  label: string
  cups: Cup[]
}

/** Sessions by week or by month, the newest line first, cups from the oldest. Empty weeks and months are left out. */
export function trayOf(cups: Cup[], period: Period, today: Date): TrayLine[] {
  const lines = new Map<string, TrayLine>()
  for (const cup of cups) {
    const start = period === 'all' ? new Date(cup.date.getFullYear(), cup.date.getMonth(), 1) : mondayOf(cup.date)
    const key = dayKey(start)
    const year = start.getFullYear() === today.getFullYear() ? '' : ` ${start.getFullYear()}`
    const label = period === 'all' ? `${MONTHS[start.getMonth()]}${year}` : `С ${longDay(start, today)}`
    const line = lines.get(key) ?? { key, label, cups: [] }
    line.cups.unshift(cup)
    lines.set(key, line)
  }
  return [...lines.values()]
}
