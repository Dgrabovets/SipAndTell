import { useState, type CSSProperties } from 'react'
import { Cup } from '../components/Cup'
import { CupRow } from '../components/CupRow'
import { Fold } from '../components/Fold'
import { Notice } from '../components/Notice'
import { Seg } from '../components/Seg'
import { PLACE_LABELS, TIME_LABELS, type Cup as Session, type TeaType } from '../data/cups'
import { dayTitle } from '../data/days'
import { drinkStore } from '../data/drinkStore'
import { bestFor } from '../data/effects'
import { mean, plural, shortDecimal } from '../data/format'
import { groupBy } from '../data/group'
import { AXES, describeMood, topMoods } from '../data/moods'
import { PERIODS, trayOf, within, type Period } from '../data/period'
import { progressOf } from '../data/progress'
import { useCups } from '../data/store'
import { byTea } from '../data/teas'
import { setSound, soundOn } from '../feedback'

const TOP = 3
/** A month never has more than six weeks, only the whole time is folded. */
const TRAY_LINES: Record<Period, number> = { fortnight: 6, month: 6, all: 3 }

const averageOf = (cups: Session[]) => mean(cups.flatMap((c) => (c.score === null ? [] : [c.score])))

/** The most frequent values with their share, the biggest first. */
function shares<K extends string>(cups: Session[], pick: (c: Session) => K, labels: Record<K, string>): { label: string; share: number }[] {
  return [...groupBy(cups, pick)].map(([key, list]) => ({ label: labels[key], share: list.length / cups.length })).sort((a, b) => b.share - a.share)
}

/** A list of shares: words, a thin line and a percentage. */
function Shares({ title, items }: { title: string; items: { label: string; share: number }[] }) {
  return (
    <div className="shares">
      <h2>{title}</h2>
      {items.map(({ label, share }) => (
        <p key={label} style={{ '--part': share } as CSSProperties}>
          <span>{label}</span>
          <b>{Math.round(share * 100)}%</b>
        </p>
      ))}
    </div>
  )
}

/** "Summary": what the diary says about the person. Conclusions in words first, every cup of the period on a tray. */
export function SummaryScreen({ onOpen, onTea }: { onOpen: (cup: Session) => void; onTea: (key: string) => void }) {
  const all = useCups()
  const [period, setPeriod] = useState<Period>('fortnight')
  const [sound, setSoundState] = useState(soundOn)
  const [today] = useState(() => new Date())

  if (all.length === 0) {
    return (
      <Notice title="Подводить пока нечего" action={{ label: 'Записать первый чай', run: () => drinkStore.open() }}>
        После нескольких чаепитий здесь станет видно, что тебе нравится и что пить, чтобы взбодриться или успокоиться.
      </Notice>
    )
  }

  const cups = within(all, period, today)
  const teas = [...byTea(cups).entries()]
  const types = [...groupBy(cups, (c) => c.type)].map(([type, list]) => ({ type: type as TeaType, count: list.length, average: averageOf(list) })).sort((a, b) => b.count - a.count)
  const best = teas
    .map(([key, list]) => ({ key, name: list[0].name, type: list[0].type, average: averageOf(list) }))
    .filter((t) => t.average !== null)
    .sort((a, b) => b.average! - a.average!)
    .slice(0, TOP)
  // A session without mood marks says nothing about the mood.
  const felt = cups.filter((c) => c.mood.some((v) => v > 0))
  // An average of different days would always be an even one, so the most frequent leading mood is taken.
  const [lead, times] = [...groupBy(felt, (c) => topMoods(c.mood)[0])].map(([axis, list]) => [axis, list.length]).sort((a, b) => b[1] - a[1])[0] ?? []
  const mood = lead === undefined ? null : describeMood(AXES.map((_, i) => (i === lead ? 1 : 0)))
  const wishes = bestFor(cups)
  const progress = progressOf(all)

  return (
    <>
      <h1>Итоги</h1>
      <Seg label="Период" options={PERIODS} value={period} onChange={setPeriod} />

      {cups.length === 0 ? (
        <Notice title="За это время чая не было">Выбери период подлиннее.</Notice>
      ) : (
        <div className="summary">
          <section>
            <p className="total">
              {cups.length} {plural(cups.length, 'чаепитие', 'чаепития', 'чаепитий')}, {teas.length} {plural(teas.length, 'разный чай', 'разных чая', 'разных чаёв')}
            </p>
            <Fold key={period} items={trayOf(cups, period, today)} limit={TRAY_LINES[period]} more={(hidden) => `Показать ещё ${hidden} ${plural(hidden, 'месяц', 'месяца', 'месяцев')}`}>
              {(shown) =>
                shown.map((line) => (
                  <div className="tray" key={line.key}>
                    <h3>{line.label}</h3>
                    <ul data-small={period === 'all'}>
                      {line.cups.map((cup) => (
                        <li key={cup.id}>
                          <button aria-label={`${cup.name}, ${dayTitle(cup.date)}`} onClick={() => onOpen(cup)}>
                            <Cup type={cup.type} score={cup.score} size={period === 'all' ? 24 : 40} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              }
            </Fold>
            <p className="muted">Каждая чашка это чаепитие. Чем полнее, тем выше оценка.</p>
          </section>

          {best.length > 0 && (
            <section>
              <h2>Что понравилось больше всего</h2>
              <ul className="rows">
                {best.map((t) => (
                  <li key={t.key}>
                    <CupRow type={t.type} score={t.average} title={t.name} detail={t.type} value={shortDecimal(t.average)} onOpen={() => onTea(t.key)} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {wishes.length > 0 && (
            <section>
              <h2>Что пить, если хочется</h2>
              <ul className="wishes">
                {wishes.map(({ wish, tea }) => (
                  <li key={wish}>
                    <button onClick={() => onTea(tea.key)}>
                      <span>{wish}</span>
                      <b>{tea.name}</b>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2>По видам</h2>
            <ul className="kinds">
              {types.map(({ type, count, average }) => (
                <li key={type}>
                  <Cup type={type} score={average} size={40} />
                  <span>{type}</span>
                  <span className="muted">
                    {count} {plural(count, 'раз', 'раза', 'раз')}
                  </span>
                  <b>{average === null ? '' : shortDecimal(average)}</b>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <div className="shares-pair">
              <Shares title="Когда" items={shares(cups, (c) => c.time, TIME_LABELS)} />
              <Shares title="Где" items={shares(cups, (c) => c.place, PLACE_LABELS)} />
            </div>
          </section>

          {mood && (
            <section>
              <h2>Чаще всего за чаем {AXES[lead!].label.toLowerCase()}</h2>
              <p className="total">{mood.title}</p>
              <p>{mood.line}</p>
              <p className="muted">
                Так было {times} {plural(times!, 'раз', 'раза', 'раз')} из {felt.length}.
              </p>
            </section>
          )}
        </div>
      )}

      <div className="summary">
        <section>
          <h2>{progress.level}</h2>
          <span className="track" style={{ '--part': progress.share } as CSSProperties} aria-hidden />
          <p>
            {progress.teas} {plural(progress.teas, 'чай', 'чая', 'чаёв')} за всё время. {progress.next ? `До уровня «${progress.next.name}» осталось ${progress.next.left} ${plural(progress.next.left, 'новый', 'новых', 'новых')}.` : 'Выше уровня нет.'}
          </p>
        </section>
        <label className="switch">
          <span>Звук при сохранении</span>
          <input
            type="checkbox"
            role="switch"
            checked={sound}
            onChange={(e) => {
              setSound(e.target.checked)
              setSoundState(e.target.checked)
            }}
          />
        </label>
      </div>
    </>
  )
}
