import { useState } from 'react'
import { TEA_COLOR, type Cup } from '../data/cups'
import { MONTHS, WEEKDAYS, dayKey, longDay, weekOf, weeksOfMonth } from '../data/days'
import { groupBy } from '../data/group'
import { plural } from '../data/format'
import { Icon } from './Icon'
import { Smooth } from './Smooth'

/** More drops than this do not fit under a date, the day opens with all of them anyway. */
const DROPS = 3

/** The current week on top of the diary. The month name unfolds it into the whole month, a day with tea takes to that day in the list. */
export function DayStrip({ cups, onPick }: { cups: Cup[]; onPick: (key: string) => void }) {
  const [now] = useState(() => new Date())
  const [month, setMonth] = useState<{ year: number; month: number } | null>(null)
  const byDay = groupBy(cups, (c) => dayKey(c.date))
  const shown = month ?? { year: now.getFullYear(), month: now.getMonth() }
  const weeks = month ? weeksOfMonth(month.year, month.month) : [weekOf(now)]
  const today = dayKey(now)

  const step = (delta: number) => {
    const d = new Date(shown.year, shown.month + delta, 1)
    setMonth({ year: d.getFullYear(), month: d.getMonth() })
  }

  return (
    <section className="days" aria-label="Календарь">
      <div className="days-head">
        <h1>
          <button aria-expanded={month !== null} onClick={() => setMonth(month ? null : shown)}>
            {MONTHS[shown.month]}
            {shown.year !== now.getFullYear() && ` ${shown.year}`}
            <svg className="chevron" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M6 9.5l6 6 6-6" />
            </svg>
          </button>
        </h1>
        {month && (
          <>
            <button className="icon-btn" aria-label="Предыдущий месяц" onClick={() => step(-1)}>
              <Icon name="back" />
            </button>
            <button className="icon-btn" aria-label="Следующий месяц" disabled={shown.year === now.getFullYear() && shown.month === now.getMonth()} onClick={() => step(1)}>
              <Icon name="forward" />
            </button>
          </>
        )}
      </div>
      <Smooth>
        <div className="days-grid">
          {WEEKDAYS.map((w) => (
            <small key={w} aria-hidden>
              {w}
            </small>
          ))}
          {weeks.flat().map((d) => {
            const key = dayKey(d)
            const drunk = byDay.get(key) ?? []
            return (
              <button
                key={key}
                className="day"
                data-today={key === today}
                data-out={month !== null && d.getMonth() !== month.month}
                disabled={drunk.length === 0}
                aria-label={`${longDay(d)}, ${drunk.length ? `${drunk.length} ${plural(drunk.length, 'чаепитие', 'чаепития', 'чаепитий')}` : 'чая не было'}`}
                onClick={() => onPick(key)}
              >
                <b>{d.getDate()}</b>
                <span>
                  {drunk.slice(0, DROPS).map((c) => (
                    <i key={c.id} style={{ background: TEA_COLOR[c.type] }} />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      </Smooth>
    </section>
  )
}
