const DAY_MS = 86_400_000
const WEEK_DAYS = 7

export const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
const MONTHS_OF = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const WEEKDAY_NAMES = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье']

/** Day of the week from Monday: 0 is Monday, 6 is Sunday. */
export const weekdayOf = (d: Date) => (d.getDay() + 6) % WEEK_DAYS

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

/** Day key for comparisons: "2026-11-18". */
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const mondayOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - weekdayOf(d))

/** The seven days from Monday of the week the date is in. */
export const weekOf = (d: Date) => Array.from({ length: WEEK_DAYS }, (_, i) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - weekdayOf(d) + i))

/** Whole weeks that cover a month: four to six rows of seven days. */
export function weeksOfMonth(year: number, month: number): Date[][] {
  const weeks: Date[][] = []
  for (let day = mondayOf(new Date(year, month, 1)); +day < +new Date(year, month + 1, 1); day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + WEEK_DAYS)) weeks.push(weekOf(day))
  return weeks
}

/** "18 ноября", with the year for another year. */
export function longDay(d: Date, now = new Date()): string {
  const day = `${d.getDate()} ${MONTHS_OF[d.getMonth()]}`
  return d.getFullYear() === now.getFullYear() ? day : `${day} ${d.getFullYear()}`
}

/** Heading of a day in the diary: "Сегодня", "Вчера", then the date, with the weekday while it is within a week. */
export function dayTitle(date: Date, now = new Date()): string {
  const days = Math.round((+startOfDay(now) - +startOfDay(date)) / DAY_MS)
  if (days <= 0) return 'Сегодня'
  if (days === 1) return 'Вчера'
  return days < WEEK_DAYS ? `${longDay(date, now)}, ${WEEKDAY_NAMES[weekdayOf(date)]}` : longDay(date, now)
}
