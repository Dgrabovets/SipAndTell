import { motion } from 'motion/react'
import { useState } from 'react'
import { CalendarButton, MonthSheet } from '../components/Calendar'
import { CupCard } from '../components/CupCard'
import { CupDetails } from '../components/CupDetails'
import { Drafts } from '../components/Drafts'
import { GlassSheet } from '../components/GlassSheet'
import { Header } from '../components/Header'
import { Nav, type Tab } from '../components/Nav'
import { Score } from '../components/Score'
import { SoundToggle } from '../components/SoundToggle'
import { SwipeRow } from '../components/SwipeRow'
import { TEA_COLOR, type Cup } from '../data/cups'
import { failureText } from '../data/api'
import { dayGroup } from '../data/days'
import { drinkStore } from '../data/drinkStore'
import { cupStore, useAppState } from '../data/store'
import { haptics } from '../feedback'
import { CatalogScreen } from './CatalogScreen'
import { FriendsScreen } from './FriendsScreen'
import { StatsScreen } from './StatsScreen'

const SKELETON_CARDS = 5

/** Cards grouped as "today", "yesterday", "this week" and so on, in list order. */
function grouped(cups: Cup[]): [string, Cup[]][] {
  const groups = new Map<string, Cup[]>()
  for (const cup of cups) {
    const label = dayGroup(cup.date)
    groups.set(label, [...(groups.get(label) ?? []), cup])
  }
  return [...groups]
}

/** The app screen: navigation, the diary with the weekly summary, calendar and cards, the other sections and the details sheet. */
export function Home() {
  const { cups, status, stale, drafts } = useAppState()
  const order = new Map(cups.map((c, i) => [c.id, i]))
  const [tab, setTab] = useState<Tab>('diary')
  const [openId, setOpenId] = useState<string | null>(null)
  const [shown, setShown] = useState(false)
  const [month, setMonth] = useState(false)
  const [from, setFrom] = useState<'top' | 'bottom'>('top')
  const [toDelete, setToDelete] = useState<Cup | null>(null)
  const [deleteError, setDeleteError] = useState('')
  // The cup stays in state while the sheet slides away, otherwise its content would vanish first.
  const opened = cups.find((c) => c.id === openId)

  /** From the calendar the ripple enters the details from the bottom, from the diary from the top. */
  const open = (id: string, edge: 'top' | 'bottom' = 'top') => {
    setFrom(edge)
    setOpenId(id)
    setShown(true)
  }

  const askDelete = (cup: Cup) => {
    setDeleteError('')
    setToDelete(cup)
  }

  const remove = async () => {
    if (!toDelete) return
    try {
      await cupStore.remove(toDelete.id)
      haptics.warning()
      setToDelete(null)
      setShown(false)
    } catch (e) {
      setDeleteError(failureText(e, 'Не удалилось. Проверь связь и попробуй ещё раз.'))
    }
  }

  return (
    <>
      {status !== 'closed' && status !== 'outside' && <Nav active={tab} onChange={setTab} />}

      {status === 'closed' && (
        <div className="empty">
          <b>Дневник по приглашению</b>
          Попроси у друга ссылку-приглашение и открой дневник по ней.
          <button className="glass-btn retry" onClick={() => cupStore.retry()}>
            Проверить ещё раз
          </button>
        </div>
      )}
      {status === 'outside' && (
        <p className="empty">
          <b>Открой дневник в Telegram</b>
          Он запускается кнопкой в боте.
        </p>
      )}

      {status === 'loading' && (
        <ul className="list skeleton-list" aria-busy="true" aria-label="Загружаю дневник">
          {Array.from({ length: SKELETON_CARDS }, (_, i) => (
            <li key={i} className="skeleton" />
          ))}
        </ul>
      )}
      {status === 'error' && (
        <div className="empty">
          <b>Не получилось загрузить</b>
          Проверь связь или открой приложение из бота ещё раз.
          <button className="glass-btn retry" onClick={() => cupStore.retry()}>
            Повторить
          </button>
        </div>
      )}

      {status === 'ready' && stale && (
        <div className="form-error" role="alert">
          {stale}
          <button className="glass-btn retry" onClick={() => cupStore.refresh()}>
            Обновить
          </button>
        </div>
      )}

      {status === 'ready' && (
        <>
          {tab === 'friends' && <FriendsScreen />}
          {tab === 'catalog' && <CatalogScreen />}
          {tab === 'stats' && <StatsScreen />}
        </>
      )}

      {status === 'ready' && tab === 'diary' && (
        <>
          <Header
            action={
              <div className="head-actions">
                <SoundToggle />
                <CalendarButton onClick={() => setMonth(true)} />
              </div>
            }
          />
          <Drafts drafts={drafts} />
          {cups.length === 0 && (
            <p className="empty">
              <b>Дневник пока пуст</b>
              Нажми плюс внизу, сфотографируй чай или расскажи о нём голосом.
            </p>
          )}
          {grouped(cups).map(([label, group]) => (
            <section key={label}>
              <h2 className="day-label">{label}</h2>
              <ul className="list">
                {group.map((cup) => {
                  const i = order.get(cup.id) ?? 0
                  return (
                    <motion.li key={cup.id} initial={{ opacity: 0, x: -70 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + Math.min(i, 10) * 0.08, type: 'spring', stiffness: 260, damping: 24 }}>
                      <SwipeRow onEdit={() => drinkStore.edit(cup)} onDelete={() => askDelete(cup)}>
                        <CupCard cup={cup} index={Math.min(i, 10)} onOpen={() => open(cup.id)} />
                      </SwipeRow>
                    </motion.li>
                  )
                })}
              </ul>
            </section>
          ))}
        </>
      )}

      <MonthSheet open={month} onClose={() => setMonth(false)} onOpenCup={(id) => open(id, 'bottom')} />

      <GlassSheet open={shown && !!opened} label={opened?.name ?? ''} tint={opened && TEA_COLOR[opened.type]} rippleFrom={from} onClose={() => setShown(false)}>
        {opened && (
          <>
            <div className="sheet-head">
              <div>
                <h2 className="sheet-title">{opened.name}</h2>
                <p className="sheet-sub">{opened.type}</p>
              </div>
              <Score value={opened.score} shape="arc" size={68} delay={0.2} />
            </div>
            <CupDetails
              cup={opened}
              actions={{
                onAgain: () => {
                  setShown(false)
                  drinkStore.open({ name: opened.name, type: opened.type })
                },
                onEdit: () => {
                  setShown(false)
                  drinkStore.edit(opened)
                },
                onDelete: () => askDelete(opened),
              }}
            />
          </>
        )}
      </GlassSheet>

      <GlassSheet open={!!toDelete} label="Удалить чаепитие" narrow onClose={() => setToDelete(null)}>
        <h2 className="sheet-title">Удалить чаепитие?</h2>
        <p className="sheet-sub">{toDelete?.name}. Вернуть его будет нельзя.</p>
        {deleteError && (
          <p className="form-error" role="alert">
            {deleteError}
          </p>
        )}
        <div className="confirm-row">
          <button className="glass-btn" onClick={() => setToDelete(null)}>
            Оставить
          </button>
          <button className="glass-btn danger" onClick={remove}>
            Удалить
          </button>
        </div>
      </GlassSheet>
    </>
  )
}
