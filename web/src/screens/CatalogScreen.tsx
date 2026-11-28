import { motion } from 'motion/react'
import { useState, type CSSProperties } from 'react'
import { AboutTea } from '../components/AboutTea'
import { TeaEffect } from '../components/Effects'
import { GlassSheet } from '../components/GlassSheet'
import { Score } from '../components/Score'
import { NO_ABOUT, TYPE_FROM_SERVER, failureText, serverMode, type TeaDto } from '../data/api'
import { TEA_COLOR, type TeaType } from '../data/cups'
import { drinkStore } from '../data/drinkStore'
import { cupStore, useAppState } from '../data/store'
import { teasOf } from '../data/teas'

/** Administrator block: new teas wait here to be approved or rejected. */
function Moderation({ pending }: { pending: TeaDto[] }) {
  const [failed, setFailed] = useState('')
  if (pending.length === 0) return null

  const decide = (id: string, approve: boolean) => {
    setFailed('')
    cupStore.moderate(id, approve).catch((e) => setFailed(failureText(e, 'Не получилось. Попробуй ещё раз.')))
  }

  return (
    <section className="stat-card" aria-label="Новые чаи на проверке">
      <h3 className="block-title">На проверке</h3>
      {failed && (
        <p className="form-error" role="alert">
          {failed}
        </p>
      )}
      {pending.map((tea) => (
        <div className="moderation-row" key={tea.id}>
          <span>
            {tea.name} <small>{TYPE_FROM_SERVER[tea.type]}</small>
          </span>
          <button className="chip pick" onClick={() => decide(tea.id, true)}>
            Принять
          </button>
          <button className="chip pick" onClick={() => decide(tea.id, false)}>
            Отклонить
          </button>
        </div>
      ))}
    </section>
  )
}

/** The "Catalog" screen: search, a filter by type and a sheet with the reference text about a tea. */
export function CatalogScreen() {
  const { cups, catalog, profile, pending } = useAppState()
  const teas = teasOf(
    cups,
    serverMode() ? catalog.map((t) => ({ name: t.name, type: TYPE_FROM_SERVER[t.type], about: t.about ?? NO_ABOUT, pending: t.status !== 'Confirmed' })) : [],
  )
  const [query, setQuery] = useState('')
  const [type, setType] = useState<TeaType | null>(null)
  const [pickedKey, setPickedKey] = useState<string | null>(null)
  const [shown, setShown] = useState(false)
  const types = [...new Set(teas.map((t) => t.type))]
  const visible = teas.filter((t) => (!type || t.type === type) && t.name.toLowerCase().includes(query.trim().toLowerCase()))
  const picked = teas.find((t) => t.key === pickedKey)

  return (
    <>
      <h1 className="title">Каталог</h1>
      <p className="subtitle">{serverMode() ? 'Проверенные чаи и твои новые' : 'Чаи, которые уже пили'}</p>

      <input className="text-input catalog-search" type="search" placeholder="Найти чай" aria-label="Найти чай" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="chips-row" role="group" aria-label="Тип чая">
        {types.map((t) => (
          <button key={t} className="chip tinted pick" aria-pressed={type === t} style={{ '--tint': TEA_COLOR[t] } as CSSProperties} onClick={() => setType(type === t ? null : t)}>
            {t}
          </button>
        ))}
      </div>

      {profile?.isAdmin && <Moderation pending={pending} />}

      {visible.length === 0 && (
        <p className="empty">
          <b>{teas.length === 0 ? 'Каталог пока пуст' : 'Ничего не нашлось'}</b>
          {teas.length === 0 ? 'Первый выпитый чай появится здесь.' : 'Попробуй другое слово или сними фильтр.'}
        </p>
      )}

      <ul className="list cat-list">
        {visible.map((t, i) => (
          <motion.li key={t.key} initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 + Math.min(i, 10) * 0.06, type: 'spring', stiffness: 260, damping: 24 }}>
            <motion.button
              className="hero-cup is-row cat-item"
              style={{ '--dot': TEA_COLOR[t.type] } as CSSProperties}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setPickedKey(t.key)
                setShown(true)
              }}
            >
              <span className="hero-name">
                {t.name}
                <small>
                  Выпито: {t.count}
                  {t.pending && ' · на проверке'}
                </small>
              </span>
              <span className="chip tinted" style={{ '--tint': TEA_COLOR[t.type] } as CSSProperties}>
                {t.type}
              </span>
              <Score value={t.rating === null ? null : Math.round(t.rating)} size={44} delay={0.2} />
            </motion.button>
          </motion.li>
        ))}
      </ul>

      <GlassSheet open={shown && !!picked} label={picked?.name ?? ''} tint={picked && TEA_COLOR[picked.type]} onClose={() => setShown(false)}>
        {picked && (
          <>
            <h2 className="sheet-title">{picked.name}</h2>
            <p className="sheet-sub">
              {picked.type}
              {picked.rating !== null && `, средняя оценка ${picked.rating.toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`}
            </p>
            <TeaEffect sessions={cups.filter((c) => c.name.toLowerCase() === picked.key)} />
            <AboutTea about={picked.about} type={picked.type} />
            <motion.button
              className="save-btn"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setShown(false)
                drinkStore.open({ name: picked.name, type: picked.type })
              }}
            >
              Выпить этот чай
            </motion.button>
          </>
        )}
      </GlassSheet>
    </>
  )
}
