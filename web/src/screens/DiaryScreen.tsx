import type { CSSProperties } from 'react'
import { Cup as CupSign } from '../components/Cup'
import { CupRow } from '../components/CupRow'
import { DayStrip } from '../components/DayStrip'
import { Drafts } from '../components/Drafts'
import { Notice } from '../components/Notice'
import { SwipeRow } from '../components/SwipeRow'
import { whereWhen, type Cup } from '../data/cups'
import { dayKey, dayTitle } from '../data/days'
import { drinkStore } from '../data/drinkStore'
import { groupBy } from '../data/group'
import { useAppState } from '../data/store'

/** Rows further down are not on the first screen, they do not wait for their turn to pour. */
const POUR_ROWS = 8

interface Props {
  /** The session that was just saved: its tea is poured in front of the person. */
  fresh: string | null
  onDay: (key: string) => void
  onOpen: (cup: Cup) => void
  onDelete: (cup: Cup) => void
}

/** The diary: the week on top, drafts from the bot, then every session by day. */
export function DiaryScreen({ fresh, onDay, onOpen, onDelete }: Props) {
  const { cups, drafts } = useAppState()
  let row = 0

  return (
    <>
      <DayStrip cups={cups} onPick={onDay} />
      <Drafts drafts={drafts} />
      {cups.length === 0 && drafts.length === 0 && (
        <Notice
          title="Здесь будет твой чай"
          action={{ label: 'Записать первый', run: () => drinkStore.open() }}
          art={
            <div className="sample">
              <CupSign type="Зелёный" score={1} size={72} />
              <CupSign type="Улун" score={6} size={72} />
              <CupSign type="Чёрный" score={10} size={72} />
            </div>
          }
        >
          Чем полнее чашка, тем больше понравилось. Для записи хватит названия и оценки.
        </Notice>
      )}
      {[...groupBy(cups, (c) => dayKey(c.date))].map(([key, group]) => (
        <section key={key} id={`day-${key}`} className="day-group">
          <h2>{dayTitle(group[0].date)}</h2>
          <ul className="rows">
            {group.map((cup) => (
              <li key={cup.id} data-fresh={cup.id === fresh} style={{ '--turn': Math.min(row++, POUR_ROWS) } as CSSProperties}>
                <SwipeRow onEdit={() => drinkStore.edit(cup)} onDelete={() => onDelete(cup)}>
                  <CupRow type={cup.type} score={cup.score} title={cup.name} detail={`${cup.type}, ${whereWhen(cup.place, cup.time)}`} onOpen={() => onOpen(cup)} />
                </SwipeRow>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
