import { useState } from 'react'
import { TYPE_FROM_SERVER } from '../data/api'
import { TEA_COLOR, type Cup as Session, type TeaType } from '../data/cups'
import { useAppState } from '../data/store'
import { byTea } from '../data/teas'
import { Cup } from './Cup'
import { Icon } from './Icon'

const TEA_TYPES = Object.keys(TEA_COLOR) as TeaType[]
const RECENT = 6
const FOUND = 8

/** A tea that can be picked in one tap. */
interface Known {
  name: string
  type: TeaType
  /** The latest session, when the user drank it. */
  last?: Session
}

/** Teas the user drank, the latest first, then the rest of the shared catalog. */
function knownTeas(cups: Session[], catalog: { name: string; type: keyof typeof TYPE_FROM_SERVER }[]): Known[] {
  const drunk = byTea(cups)
  const own = [...drunk.values()].map(([last]) => ({ name: last.name, type: last.type, last }))
  return [...own, ...catalog.filter((t) => !drunk.has(t.name.toLowerCase())).map((t) => ({ name: t.name, type: TYPE_FROM_SERVER[t.type] }))]
}

interface Props {
  name: string
  type: TeaType | null
  /** The type is null for a new tea: the picker then asks for it. */
  onPick: (name: string, type: TeaType | null) => void
}

/** Choice of the tea: recent ones in one tap, any other by typing, a new one by its name and type. */
export function TeaPicker({ name, type, onPick }: Props) {
  const { cups, catalog } = useAppState()
  const [query, setQuery] = useState('')
  const teas = knownTeas(cups, catalog)
  const typed = query.trim()
  const found = typed ? teas.filter((t) => t.name.toLowerCase().includes(typed.toLowerCase())).slice(0, FOUND) : teas.filter((t) => t.last).slice(0, RECENT)
  const exact = teas.find((t) => t.name.toLowerCase() === typed.toLowerCase())

  if (name) {
    return (
      <section aria-label="Какой это чай">
        <p className="lead">
          <b>{name}</b> ещё не записан. Какой это чай?
        </p>
        <div className="types">
          {TEA_TYPES.map((t) => (
            <button key={t} type="button" onClick={() => onPick(name, t)}>
              <Cup type={t} score={8} size={48} />
              {t}
            </button>
          ))}
        </div>
        <button type="button" className="text-btn" onClick={() => onPick('', null)}>
          Выбрать другой
        </button>
      </section>
    )
  }

  return (
    <section aria-label="Что пьёшь">
      <label className="search">
        <Icon name="search" />
        <input
          type="search"
          // Nothing to choose from yet: the keyboard opens at once.
          autoFocus={teas.length === 0}
          placeholder="Название чая"
          aria-label="Название чая"
          maxLength={200}
          enterKeyHint="done"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || !typed) return
            e.preventDefault()
            onPick(exact?.name ?? typed, exact?.type ?? type)
          }}
        />
      </label>

      {found.length > 0 && <h3 className="group">{typed ? 'Нашлось' : 'Недавние'}</h3>}
      <ul className="rows">
        {found.map((t) => (
          <li key={t.name}>
            <button type="button" className="row" onClick={() => onPick(t.name, t.type)}>
              <Cup type={t.type} score={t.last ? t.last.score : 5} />
              <span className="row-text">
                <b>{t.name}</b>
                <small>{t.type}</small>
              </span>
            </button>
          </li>
        ))}
        {typed && !exact && (
          <li>
            <button type="button" className="row" onClick={() => onPick(typed, type)}>
              <span className="row-plus">
                <Icon name="plus" />
              </span>
              <span className="row-text">
                <b>{typed}</b>
                <small>Записать как новый чай</small>
              </span>
            </button>
          </li>
        )}
      </ul>
      {found.length === 0 && !typed && <p className="hint">Напиши название, как на упаковке. В следующий раз чай будет здесь в списке.</p>}
    </section>
  )
}
