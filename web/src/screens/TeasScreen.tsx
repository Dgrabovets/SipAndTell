import { useState } from 'react'
import { Cup } from '../components/Cup'
import { CupRow } from '../components/CupRow'
import { Icon } from '../components/Icon'
import { Notice } from '../components/Notice'
import { Seg } from '../components/Seg'
import { TYPE_FROM_SERVER, failureText, type TeaDto } from '../data/api'
import { TEA_COLOR, type TeaType } from '../data/cups'
import { drinkStore } from '../data/drinkStore'
import { oneDecimal, plural, shortDecimal } from '../data/format'
import { cupStore, useAppState } from '../data/store'
import type { Tea } from '../data/teas'

const TYPES = Object.keys(TEA_COLOR) as TeaType[]
const ORDERS = [
  { id: 'recent' as const, label: 'Недавние' },
  { id: 'best' as const, label: 'Лучшие' },
]

/** Administrator block: new teas wait here to be approved or rejected. */
function Moderation({ pending }: { pending: TeaDto[] }) {
  const [failed, setFailed] = useState('')
  if (pending.length === 0) return null

  const decide = (id: string, approve: boolean) => {
    setFailed('')
    cupStore.moderate(id, approve).catch((e) => setFailed(failureText(e, 'Не получилось. Попробуй ещё раз.')))
  }

  return (
    <section className="moderation">
      <h2>Новые чаи на проверке</h2>
      {failed && (
        <p className="alert" role="alert">
          {failed}
        </p>
      )}
      <ul>
        {pending.map((tea) => (
          <li key={tea.id}>
            <span className="row-text">
              <b>{tea.name}</b>
              <small>{TYPE_FROM_SERVER[tea.type]}</small>
            </span>
            <div className="pair">
              <button className="btn soft" onClick={() => decide(tea.id, false)}>
                Отклонить
              </button>
              <button className="btn soft" onClick={() => decide(tea.id, true)}>
                Принять
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** What the user and the friends think of a tea, in one line. */
function detail(tea: Tea): string {
  const parts: string[] = [tea.type]
  if (tea.count > 1) parts.push(`${tea.count} ${plural(tea.count, 'раз', 'раза', 'раз')}`)
  if (tea.friends !== null) parts.push(`друзья ${oneDecimal(tea.friends)}`)
  return parts.join(', ')
}

/** "Teas": find one by name or type and see at once whether it is worth it. */
export function TeasScreen({ teas, onOpen }: { teas: Tea[]; onOpen: (tea: Tea) => void }) {
  const { profile, pending } = useAppState()
  const [query, setQuery] = useState('')
  const [type, setType] = useState<TeaType | null>(null)
  const [order, setOrder] = useState<'recent' | 'best'>('recent')
  const typed = query.trim()
  const visible = teas.filter((t) => (!type || t.type === type) && t.name.toLowerCase().includes(typed.toLowerCase()))
  // Teas come with the drunk ones in the order of the diary. By score: the own one first, the friends' for a tea not drunk yet.
  const sorted = order === 'best' ? [...visible].sort((a, b) => (b.mine ?? b.friends ?? 0) - (a.mine ?? a.friends ?? 0)) : [...visible].sort((a, b) => Number(b.count > 0) - Number(a.count > 0))

  if (teas.length === 0) {
    return (
      <Notice title="Чаёв пока нет" action={{ label: 'Записать первый', run: () => drinkStore.open() }}>
        Каждый записанный чай появится здесь: в магазине можно будет быстро вспомнить, понравился он или нет.
      </Notice>
    )
  }

  return (
    <>
      <h1>Чаи</h1>
      <label className="search">
        <Icon name="search" />
        <input type="search" placeholder="Название чая" aria-label="Найти чай" enterKeyHint="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <div className="types" role="group" aria-label="Тип чая">
        {TYPES.map((t) => (
          <button key={t} aria-pressed={type === t} onClick={() => setType(type === t ? null : t)}>
            <Cup type={t} score={8} size={40} />
            {t}
          </button>
        ))}
      </div>

      {profile?.isAdmin && <Moderation pending={pending} />}

      {visible.length === 0 ? (
        <Notice title={typed ? `«${typed}» не нашёлся` : 'Такого ещё не было'} type={type} action={{ label: 'Записать его', run: () => drinkStore.open({ name: typed, type: type ?? undefined }) }}>
          {type && typed ? 'Сними выбор типа или запиши как новый чай.' : 'Можно записать его как новый.'}
        </Notice>
      ) : (
        <>
          <Seg label="Порядок" options={ORDERS} value={order} onChange={setOrder} />
          <ul className="rows">
            {sorted.map((tea) => (
              <li key={tea.key}>
                <CupRow type={tea.type} score={tea.mine} title={tea.name} detail={detail(tea)} value={tea.mine === null ? null : shortDecimal(tea.mine)} onOpen={() => onOpen(tea)} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
