import { useState } from 'react'
import { TYPE_FROM_SERVER, failureText, type DraftDto } from '../data/api'
import { drinkStore } from '../data/drinkStore'
import { cupStore } from '../data/store'
import { Cup } from './Cup'
import { Icon } from './Icon'

/** Drafts the bot made from sent files: a tap opens the form with them, the cross throws one away. */
export function Drafts({ drafts }: { drafts: DraftDto[] }) {
  const [error, setError] = useState('')
  if (drafts.length === 0) return null

  const drop = (id: string) => {
    setError('')
    cupStore.removeDraft(id).catch((e) => setError(failureText(e, 'Черновик не убрался. Попробуй ещё раз.')))
  }

  return (
    <section className="day-group" aria-label="Черновики из бота">
      <h2>Из бота, проверь и сохрани</h2>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <ul className="rows">
        {drafts.map((draft) => (
          <li key={draft.id} className="draft">
            <button className="row" onClick={() => drinkStore.fromDraft(draft)}>
              <Cup type={draft.teaType && TYPE_FROM_SERVER[draft.teaType]} score={draft.score} />
              <span className="row-text">
                <b>{draft.teaName ?? 'Чай без названия'}</b>
                {draft.review && <small>{draft.review}</small>}
              </span>
            </button>
            <button className="icon-btn" aria-label="Убрать черновик" onClick={() => draft.id && drop(draft.id)}>
              <Icon name="close" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
