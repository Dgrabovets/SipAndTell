const DAY_MS = 86_400_000

export const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
const MONTHS_OF = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

/** Day of the week from Monday: 0 is Monday, 6 is Sunday. */
export const weekdayOf = (d: Date) => (d.getDay() + 6) % 7

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

/** Day key for comparisons: "2026-11-18". */
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const mondayOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - weekdayOf(d))

/** Group title in the list: today, yesterday, this week, last week, then the month name, with the year for other years. */
export function dayGroup(date: Date, now = new Date()): string {
  const days = Math.round((+startOfDay(now) - +startOfDay(date)) / DAY_MS)
  if (days <= 0) return 'Сегодня'
  if (days === 1) return 'Вчера'
  const weeks = Math.round((+mondayOf(now) - +mondayOf(date)) / (7 * DAY_MS))
  if (weeks <= 0) return 'На этой неделе'
  if (weeks === 1) return 'На прошлой неделе'
  const month = MONTHS[date.getMonth()]
  return date.getFullYear() === now.getFullYear() ? month : `${month} ${date.getFullYear()}`
}

/** "18 ноября". */
export const longDay = (d: Date) => `${d.getDate()} ${MONTHS_OF[d.getMonth()]}`
