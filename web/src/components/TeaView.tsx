import { useState } from 'react'
import { serverMode } from '../data/api'
import { whereWhen, type Cup as Session } from '../data/cups'
import { dayTitle } from '../data/days'
import { otherTeas, teaEffects } from '../data/effects'
import { oneDecimal, plural, shortDecimal } from '../data/format'
import { useCups } from '../data/store'
import { byTea, friendsOf, type Tea } from '../data/teas'
import { Bars, type Series } from './Bars'
import { Compare, Face } from './Compare'
import { Cup } from './Cup'
import { CupRow } from './CupRow'
import { Fold } from './Fold'

/** The effect of the tea next to the friends' average, or next to another tea the user marked. */
function Effect({ tea, sessions, cups }: { tea: Tea; sessions: Session[]; cups: Session[] }) {
  const [picked, setPicked] = useState('')
  const { mine, friends } = teaEffects(sessions)
  if (!mine && !friends) return null

  const others = mine ? otherTeas(cups, tea.name) : []
  const other = others.find((t) => t.key === picked)
  const them = other ? { name: other.name, values: other.values } : friends && { name: 'Друзья', values: friends }
  const series: Series[] = [...(mine ? [{ name: other ? tea.name : 'Ты', color: 'you' as const, values: mine }] : []), ...(them ? [{ ...them, color: 'them' as const }] : [])]

  return (
    <section>
      <h3>Как действует</h3>
      <Bars series={series} />
      {others.length > 0 && (
        <label className="pick">
          <span>Сравнить</span>
          <select value={picked} onChange={(e) => setPicked(e.target.value)}>
            <option value="">{friends ? 'с друзьями' : 'с другим чаем'}</option>
            {others.map((t) => (
              <option key={t.key} value={t.key}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      )}
    </section>
  )
}

/** Everything about one tea: is it worth drinking first, then the friends, the history, the effect and the reference text. */
export function TeaView({ tea, onOpen, onDrink }: { tea: Tea; onOpen: (cup: Session) => void; onDrink: () => void }) {
  const cups = useCups()
  const sessions = byTea(cups).get(tea.key) ?? []
  const friends = friendsOf(sessions)
  const { origin, brew, notes, text, effect, caffeine } = tea.about

  return (
    <article className="view">
      <div className="hero">
        <Cup type={tea.type} score={tea.mine} size={112} />
        <div>
          {tea.mine === null ? <p className="hero-none">{tea.count ? 'Без оценки' : 'Ты его ещё не пил'}</p> : <p className="hero-score">{shortDecimal(tea.mine)}<small> из 10</small></p>}
          <p>
            {tea.type}
            {tea.count > 0 && `, пил ${tea.count} ${plural(tea.count, 'раз', 'раза', 'раз')}`}
          </p>
          {tea.pending && serverMode() && <p>Ждёт проверки, видишь только ты</p>}
        </div>
      </div>

      {friends.length > 0 && (
        <section>
          <h3>Друзья ставят {oneDecimal(tea.friends)}</h3>
          <ul className="compares">
            {friends.map((f) => (
              <li key={f.id ?? f.name} aria-label={`${f.name}: ${f.score} из 10`}>
                <Face name={f.name} color={f.color} />
                <span>{f.name}</span>
                <Compare mine={tea.mine} theirs={f.score} color={f.color} />
                <b>{f.score}</b>
              </li>
            ))}
          </ul>
        </section>
      )}

      {sessions.length > 0 && (
        <section>
          <h3>{sessions.length > 1 ? 'Твои чаепития' : 'Твоё чаепитие'}</h3>
          <Fold items={sessions} limit={3} more={(hidden) => `Показать ещё ${hidden}`}>
            {(shown) => (
              <ul className="rows">
                {shown.map((cup) => (
                  <li key={cup.id}>
                    <CupRow type={cup.type} score={cup.score} title={dayTitle(cup.date)} detail={whereWhen(cup.place, cup.time)} onOpen={() => onOpen(cup)} />
                  </li>
                ))}
              </ul>
            )}
          </Fold>
        </section>
      )}

      <Effect tea={tea} sessions={sessions} cups={cups} />

      <section>
        <h3>О чае</h3>
        <p>{text}</p>
        {effect && <p>{effect}</p>}
        <dl>
          {notes.length > 0 && (
            <>
              <dt>Вкус</dt>
              <dd>{notes.join(', ')}</dd>
            </>
          )}
          {brew && (
            <>
              <dt>Заваривать</dt>
              <dd>{brew}</dd>
            </>
          )}
          {caffeine && (
            <>
              <dt>Кофеин</dt>
              <dd>{caffeine}</dd>
            </>
          )}
          {origin && (
            <>
              <dt>Откуда</dt>
              <dd>{origin}</dd>
            </>
          )}
        </dl>
        {!serverMode() && <p className="muted">Демо: справка написана для примера.</p>}
      </section>

      <footer className="sheet-foot">
        <button className="btn main" onClick={onDrink}>
          Записать этот чай
        </button>
      </footer>
    </article>
  )
}
