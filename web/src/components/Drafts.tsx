import { motion } from 'motion/react'
import { useState } from 'react'
import { failureText, type DraftDto } from '../data/api'
import { drinkStore } from '../data/drinkStore'
import { cupStore } from '../data/store'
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
    <section aria-label="Черновики из бота">
      <h2 className="day-label">Черновики из бота</h2>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <ul className="list">
        {drafts.map((draft) => (
          <motion.li key={draft.id} className="draft-card" initial={{ opacity: 0, x: -70 }} animate={{ opacity: 1, x: 0 }}>
            <button className="draft-open" onClick={() => drinkStore.fromDraft(draft)}>
              <b>{draft.teaName ?? 'Новое чаепитие'}</b>
              <small>{draft.review ?? 'Проверь и сохрани'}</small>
            </button>
            <button className="draft-drop" aria-label="Убрать черновик" onClick={() => draft.id && drop(draft.id)}>
              <Icon name="close" />
            </button>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
