import type { Cup, TeaType } from './cups'
import { MONTHS, dayKey, startOfDay } from './days'

export type Period = 'fortnight' | 'month' | 'all'

export const PERIODS: { id: Period; label: string; title: string }[] = [
  { id: 'fortnight', label: 'Две недели', title: 'Чаепития за две недели' },
  { id: 'month', label: 'Месяц', title: 'Чаепития за 30 дней' },
  { id: 'all', label: 'Всё время', title: 'Чаепития за год по месяцам' },
]

const DAYS = { fortnight: 14, month: 30 }
const YEAR_MONTHS = 12
/** On a month every fifth day is labelled, all thirty do not fit a phone. */
const LABEL_STEP = 5

/** One column of the sessions chart: a day, or a month for the whole time. */
export interface Column {
  key: string
  label: string
  cups: Cup[]
}

const daysBack = (today: Date, n: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - n)

/** Sessions that belong to the period, today included. */
export const within = (cups: Cup[], period: Period, today: Date): Cup[] => (period === 'all' ? cups : cups.filter((c) => +startOfDay(c.date) >= +daysBack(today, DAYS[period] - 1)))

/** Columns of the sessions chart, oldest first. */
export function columnsOf(cups: Cup[], period: Period, today: Date): Column[] {
  if (period === 'all') {
    return Array.from({ length: YEAR_MONTHS }, (_, i) => {
      const month = new Date(today.getFullYear(), today.getMonth() - (YEAR_MONTHS - 1 - i), 1)
      const inMonth = (d: Date) => d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth()
      return { key: dayKey(month), label: MONTHS[month.getMonth()].slice(0, 3).toLowerCase(), cups: cups.filter((c) => inMonth(c.date)) }
    })
  }
  const count = DAYS[period]
  return Array.from({ length: count }, (_, i) => {
    const back = count - 1 - i
    const day = daysBack(today, back)
    return { key: dayKey(day), label: period === 'month' && back % LABEL_STEP !== 0 ? '' : String(day.getDate()), cups: cups.filter((c) => dayKey(c.date) === dayKey(day)) }
  })
}

/** Sessions of a column by tea type: a year of cups does not fit one block per cup. */
export function countByType(cups: Cup[]): [TeaType, number][] {
  const counts = new Map<TeaType, number>()
  for (const cup of cups) counts.set(cup.type, (counts.get(cup.type) ?? 0) + 1)
  return [...counts]
}
