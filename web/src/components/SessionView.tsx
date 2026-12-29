import { useState } from 'react'
import { whereWhen, type Cup } from '../data/cups'
import { dayTitle } from '../data/days'
import { averageEffects, shareText, wordsOf } from '../data/effects'
import { plural } from '../data/format'
import { AXES, describeMood } from '../data/moods'
import { PHOTO_LABELS } from '../data/photos'
import { cupStore, useCups } from '../data/store'
import { Bars, type Series } from './Bars'
import { Compare, Face } from './Compare'
import { Icon } from './Icon'
import { MoodCup } from './MoodCup'
import { PhotoImage } from './PhotoImage'

interface Props {
  cup: Cup
  onTea: () => void
  onAgain: () => void
  onEdit: () => void
  onDelete: () => void
}

const marked = (values: number[]) => values.some((v) => v > 0)
const COPIED_MS = 2000

/** One session: the score and the words first, then the mood, the friends, the effect and the photos. */
export function SessionView({ cup, onTea, onAgain, onEdit, onDelete }: Props) {
  const [copied, setCopied] = useState(false)
  const times = useCups().filter((c) => c.name.toLowerCase() === cup.name.toLowerCase()).length
  const mood = marked(cup.mood) ? describeMood(cup.mood) : null
  const mine = cup.effects['Ты']
  const others = Object.entries(cup.effects).flatMap(([name, values]) => (name !== 'Ты' && marked(values) ? [values] : []))
  const effects: Series[] = [...(marked(mine) ? [{ name: 'Ты', color: 'you' as const, values: mine }] : []), ...(others.length ? [{ name: 'Друзья', color: 'them' as const, values: averageEffects(others) }] : [])]

  /** The system share menu when there is one, otherwise the clipboard. */
  const share = async () => {
    try {
      if (navigator.share) return await navigator.share({ text: shareText(cup) })
      await navigator.clipboard.writeText(shareText(cup))
      setCopied(true)
      setTimeout(() => setCopied(false), COPIED_MS)
    } catch {
      /* the menu was closed or the clipboard is unavailable */
    }
  }

  return (
    <article className="view">
      <div className="hero">
        <MoodCup session={cup} size={136} />
        <div>
          {cup.score === null ? <p className="hero-none">Без оценки</p> : <p className="hero-score">{cup.score}<small> из 10</small></p>}
          <p>{cup.type}</p>
          <p>
            {dayTitle(cup.date)}, {whereWhen(cup.place, cup.time)}
          </p>
        </div>
      </div>

      {cup.review && <p className="review">{cup.review}</p>}

      {mood && (
        <section>
          <h3>{mood.title}</h3>
          <p>{mood.line}</p>
          <p className="muted">Настроение: {wordsOf(AXES.map((a) => a.label), cup.mood).join(', ')}.</p>
        </section>
      )}

      {cup.friends.length > 0 && (
        <section>
          <h3>Друзья об этом чае</h3>
          <ul className="compares">
            {cup.friends.map((f) => (
              <li key={f.id ?? f.name} aria-label={`${f.name}: ${f.score} из 10${cup.score === null ? '' : `, ты: ${cup.score}`}`}>
                <Face name={f.name} color={f.color} />
                <span>{f.name}</span>
                <Compare mine={cup.score} theirs={f.score} color={f.color} />
                <b>{f.score}</b>
              </li>
            ))}
          </ul>
          {cup.score !== null && <p className="muted">Синяя точка это ты.</p>}
        </section>
      )}

      {effects.length > 0 && (
        <section>
          <h3>Как подействовал</h3>
          <Bars series={effects} />
        </section>
      )}

      {!!cup.photos?.length && (
        <section>
          <h3>Фото</h3>
          <ul className="photos">
            {cup.photos.map((kind) => (
              <li key={`${cup.id}-${kind}`}>
                <PhotoImage load={() => cupStore.photo(cup.id, kind)} alt={PHOTO_LABELS[kind]} />
                <small>{PHOTO_LABELS[kind]}</small>
              </li>
            ))}
          </ul>
        </section>
      )}

      <button className="more" onClick={onTea}>
        <span>
          <b>Всё об этом чае</b>
          <small>{times > 1 ? `Ты пил его ${times} ${plural(times, 'раз', 'раза', 'раз')}` : 'Справка и сравнение с другими'}</small>
        </span>
        <Icon name="forward" />
      </button>

      <footer className="sheet-foot">
        <button className="btn main" onClick={onAgain}>
          <Icon name="again" />
          Пью снова
        </button>
        <button className="icon-btn" aria-label="Изменить" onClick={onEdit}>
          <Icon name="edit" />
        </button>
        <button className="icon-btn" aria-label={copied ? 'Скопировано' : 'Поделиться'} onClick={share}>
          <Icon name={copied ? 'check' : 'share'} />
        </button>
        <button className="icon-btn danger" aria-label="Удалить" onClick={onDelete}>
          <Icon name="trash" />
        </button>
      </footer>
    </article>
  )
}
