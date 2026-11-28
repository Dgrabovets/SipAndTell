import { AnimatePresence, motion } from 'motion/react'
import { useState, type CSSProperties } from 'react'
import { TEA_COLOR, type Cup } from '../data/cups'
import { useCups } from '../data/store'
import { MONTHS, WEEKDAYS, dayKey, longDay, weekdayOf } from '../data/days'
import { CupCard } from './CupCard'
import { GlassSheet } from './GlassSheet'
import { Icon } from './Icon'
import { Smooth } from './Smooth'

const WEEKS = 6
const cupsOf = (cups: Cup[], key: string) => cups.filter((c) => dayKey(c.date) === key)

/** Header button that opens the month sheet. */
export function CalendarButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button className="round-icon" aria-label="Календарь" whileTap={{ scale: 0.88 }} onClick={onClick}>
      <Icon name="calendar" />
    </motion.button>
  )
}

/** 42 days: six full weeks, so the calendar keeps its height. Days of neighbouring months are included. */
function monthCells(year: number, month: number): Date[] {
  const start = new Date(year, month, 1 - weekdayOf(new Date(year, month, 1)))
  return Array.from({ length: WEEKS * 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
}

interface Props {
  open: boolean
  onClose: () => void
  /** Open a session's details: the calendar closes. */
  onOpenCup: (id: string) => void
}

/** Compact month sheet of constant size, always six rows. Months slide when switched,
 *  a tap on a day shows its sessions with the same cards as the diary. The list below changes height smoothly. */
export function MonthSheet({ open, onClose, onOpenCup }: Props) {
  const cups = useCups()
  const [now] = useState(() => new Date())
  const [shown, setShown] = useState({ year: now.getFullYear(), month: now.getMonth(), dir: 1 })
  const [peek, setPeek] = useState(dayKey(now))
  const today = dayKey(now)
  const dayCups = cupsOf(cups, peek)
  const peekDate = new Date(`${peek}T12:00:00`)
  const monthKey = shown.year * 12 + shown.month

  const step = (delta: number) => {
    const d = new Date(shown.year, shown.month + delta, 1)
    setShown({ year: d.getFullYear(), month: d.getMonth(), dir: delta })
  }

  /** A tap selects the day, a tap on a day of a neighbouring month also switches to that month. */
  const pick = (d: Date) => {
    setPeek(dayKey(d))
    const delta = (d.getFullYear() - shown.year) * 12 + d.getMonth() - shown.month
    if (delta !== 0) setShown({ year: d.getFullYear(), month: d.getMonth(), dir: delta > 0 ? 1 : -1 })
  }

  /** Back to today and its month. */
  const backToToday = () => {
    const delta = (now.getFullYear() - shown.year) * 12 + now.getMonth() - shown.month
    setPeek(today)
    setShown({ year: now.getFullYear(), month: now.getMonth(), dir: delta >= 0 ? 1 : -1 })
  }
  const away = peek !== today || monthKey !== now.getFullYear() * 12 + now.getMonth()

  return (
    <GlassSheet open={open} label="Календарь" narrow onClose={onClose}>
      <div className="cal-head">
        <button className="round-icon" aria-label="Предыдущий месяц" onClick={() => step(-1)}>
          <Icon name="back" />
        </button>
        <h2 className="sheet-title">
          {MONTHS[shown.month]} {shown.year}
        </h2>
        <button className="round-icon" aria-label="Следующий месяц" onClick={() => step(1)}>
          <Icon name="forward" />
        </button>
      </div>

      <div className="cal-weekdays">
        {WEEKDAYS.map((w) => (
          <small key={w}>{w}</small>
        ))}
      </div>
      <div className="cal-pane">
        <AnimatePresence mode="popLayout" initial={false} custom={shown.dir}>
          <motion.div
            key={monthKey}
            className="cal-grid"
            custom={shown.dir}
            variants={{
              enter: (dir: number) => ({ x: dir * 60, opacity: 0 }),
              show: { x: 0, opacity: 1 },
              leave: (dir: number) => ({ x: dir * -60, opacity: 0 }),
            }}
            initial="enter"
            animate="show"
            exit="leave"
            transition={{ duration: 0.32, ease: [0.3, 0.7, 0.3, 1] }}
          >
            {monthCells(shown.year, shown.month).map((d) => {
              const key = dayKey(d)
              const colors = [...new Set(cupsOf(cups, key).map((c) => TEA_COLOR[c.type]))]
              return (
                <button key={key} className={d.getMonth() === shown.month ? 'cal-day' : 'cal-day out'} style={{ '--today': key === today ? 1 : 0 } as CSSProperties} aria-pressed={peek === key} onClick={() => pick(d)}>
                  <b>{d.getDate()}</b>
                  <span className="cal-dots" aria-hidden>
                    {colors.slice(0, 3).map((c) => (
                      <i key={c} style={{ background: c }} />
                    ))}
                  </span>
                </button>
              )
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      <section className="agenda" aria-label={longDay(peekDate)}>
        <div className="agenda-head">
          <h3>{longDay(peekDate)}</h3>
          <AnimatePresence>
            {away && (
              <motion.button className="today-btn" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} whileTap={{ scale: 0.92 }} onClick={backToToday}>
                Сегодня
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        <Smooth>
          {dayCups.length === 0 && <p>В этот день чая не было</p>}
          <ul className="list">
            {dayCups.map((cup, i) => (
              <motion.li key={`${peek}-${cup.id}`} initial={{ opacity: 0, x: -70 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.08, type: 'spring', stiffness: 260, damping: 24 }}>
                <CupCard
                  cup={cup}
                  index={i}
                  onOpen={() => {
                    onClose()
                    onOpenCup(cup.id)
                  }}
                />
              </motion.li>
            ))}
          </ul>
        </Smooth>
      </section>
    </GlassSheet>
  )
}
