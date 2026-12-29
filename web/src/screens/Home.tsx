import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DrinkSheet } from '../components/DrinkSheet'
import { FriendView } from '../components/FriendView'
import { Notice } from '../components/Notice'
import { SessionView } from '../components/SessionView'
import { Sheet } from '../components/Sheet'
import { TabBar, type Tab } from '../components/TabBar'
import { TeaView } from '../components/TeaView'
import { NO_ABOUT, TYPE_FROM_SERVER, failureText, serverMode } from '../data/api'
import type { Cup } from '../data/cups'
import { dayKey } from '../data/days'
import { drinkStore } from '../data/drinkStore'
import { friendRows } from '../data/friends'
import { cupStore, useAppState } from '../data/store'
import { teasOf } from '../data/teas'
import { haptics } from '../feedback'
import { DiaryScreen } from './DiaryScreen'
import { FriendsScreen } from './FriendsScreen'
import { SummaryScreen } from './SummaryScreen'
import { TeasScreen } from './TeasScreen'

const SKELETON_ROWS = 6
/** Sessions of the diary drawn at once. */
const PORTION = 40
/** The cups are poured once, when the app opens. */
const POURING_MS = 1400

/** Screens away from which scrolling would only be a blur. */
const FAR = 3

/** Takes the list to a day: a near one is scrolled to, a far one opens at once. */
function showDay(key: string) {
  const day = document.getElementById(`day-${key}`)
  if (!day) return
  const far = Math.abs(day.getBoundingClientRect().top) > FAR * window.innerHeight
  day.scrollIntoView({ block: 'start', behavior: far || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

/** What the sheet shows. One view leads to another, Back returns to the previous one. */
type View = { kind: 'session' | 'tea' | 'friend'; key: string | number }

/** The whole app: four sections with the bar below, one sheet for a session, a tea or a friend, and the record form. */
export function Home() {
  const { cups, status, stale, catalog, friends: serverFriends } = useAppState()
  const [tab, setTab] = useState<Tab>('diary')
  const [views, setViews] = useState<View[]>([])
  const [fresh, setFresh] = useState<string | null>(null)
  const [pouring, setPouring] = useState(true)
  const [limit, setLimit] = useState(PORTION)
  const showMore = useCallback(() => setLimit((n) => n + PORTION), [])
  const [toDelete, setToDelete] = useState<Cup | null>(null)
  const [deleteError, setDeleteError] = useState('')
  /** Where every section was left. */
  const scroll = useRef<Partial<Record<Tab, number>>>({})
  const known = useRef<Set<string> | null>(null)

  const teas = teasOf(
    cups,
    catalog.map((t) => ({ name: t.name, type: TYPE_FROM_SERVER[t.type], about: t.about ?? NO_ABOUT, pending: t.status !== 'Confirmed' })),
  )
  const friends = friendRows(cups, serverMode() ? serverFriends : [])

  const go = (next: Tab) => {
    if (next === tab) return window.scrollTo({ top: 0, behavior: 'smooth' })
    scroll.current[tab] = window.scrollY
    setTab(next)
  }
  useLayoutEffect(() => {
    window.scrollTo(0, scroll.current[tab] ?? 0)
  }, [tab])

  useEffect(() => {
    if (status !== 'ready') return
    const timer = setTimeout(() => setPouring(false), POURING_MS)
    return () => clearTimeout(timer)
  }, [status])

  // A session that was just saved is shown in the diary, wherever it was started from.
  useEffect(() => {
    if (status !== 'ready') return
    const added = known.current && cups.find((c) => !known.current!.has(c.id))
    known.current = new Set(cups.map((c) => c.id))
    if (!added) return
    setViews([])
    setFresh(added.id)
    scroll.current.diary = 0
    setTab('diary')
    // Today is on top anyway, together with the week.
    const timer = setTimeout(() => (dayKey(added.date) === dayKey(new Date()) ? window.scrollTo({ top: 0, behavior: 'smooth' }) : showDay(dayKey(added.date))), 50)
    return () => clearTimeout(timer)
  }, [cups, status])

  /** The day may be further down than what is drawn so far. */
  const goToDay = (key: string) => {
    const last = cups.findLastIndex((c) => dayKey(c.date) === key)
    setLimit((n) => Math.max(n, last + 1 + PORTION))
    requestAnimationFrame(() => showDay(key))
  }

  const open = (view: View) => setViews((v) => [...v, view])
  const openCup = (cup: Cup) => open({ kind: 'session', key: cup.id })
  const close = () => setViews([])
  const drink = (name: string, type: Cup['type']) => {
    close()
    drinkStore.open({ name, type })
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
      close()
    } catch (e) {
      setDeleteError(failureText(e, 'Не удалилось. Проверь связь и попробуй ещё раз.'))
    }
  }

  const view = views.at(-1)
  const cup = view?.kind === 'session' ? cups.find((c) => c.id === view.key) : undefined
  const tea = view?.kind === 'tea' ? teas.find((t) => t.key === view.key) : undefined
  const friend = view?.kind === 'friend' ? friends.find((f) => f.key === view.key) : undefined

  if (status === 'closed')
    return (
      <Notice title="Дневник по приглашению" action={{ label: 'Проверить ещё раз', run: () => cupStore.retry() }}>
        Попроси у друга ссылку-приглашение и открой дневник по ней.
      </Notice>
    )
  if (status === 'outside') return <Notice title="Открой дневник в Telegram">Он запускается кнопкой в боте.</Notice>
  if (status === 'error')
    return (
      <Notice title="Дневник не загрузился" action={{ label: 'Загрузить ещё раз', run: () => cupStore.retry() }}>
        Проверь связь. Если не поможет, открой приложение из бота заново.
      </Notice>
    )

  return (
    <>
      <main className="screen" data-pouring={pouring} key={tab}>
        {stale && (
          <div className="alert" role="alert">
            {stale}
            <button className="text-btn" onClick={() => cupStore.refresh()}>
              Обновить
            </button>
          </div>
        )}
        {status === 'loading' ? (
          <ul className="rows skeleton" aria-busy="true" aria-label="Загружаю дневник">
            {Array.from({ length: SKELETON_ROWS }, (_, i) => (
              <li key={i}>
                <i />
                <span />
              </li>
            ))}
          </ul>
        ) : (
          <>
            {tab === 'diary' && <DiaryScreen limit={limit} onMore={showMore} fresh={fresh} onDay={goToDay} onOpen={openCup} onDelete={askDelete} />}
            {tab === 'teas' && <TeasScreen teas={teas} onOpen={(t) => open({ kind: 'tea', key: t.key })} />}
            {tab === 'friends' && <FriendsScreen friends={friends} onOpen={(f) => open({ kind: 'friend', key: f.key })} />}
            {tab === 'summary' && <SummaryScreen onOpen={openCup} onTea={(key) => open({ kind: 'tea', key })} />}
          </>
        )}
      </main>

      <TabBar active={tab} onChange={go} onAdd={() => drinkStore.open()} />

      <Sheet open={!!(cup || tea || friend)} title={(cup ?? tea ?? friend)?.name ?? ''} view={`${view?.kind} ${view?.key}`} onClose={close} onBack={views.length > 1 ? () => setViews((v) => v.slice(0, -1)) : undefined} tall>
        {cup && (
          <SessionView
            key={cup.id}
            cup={cup}
            onTea={() => open({ kind: 'tea', key: cup.name.toLowerCase() })}
            onAgain={() => drink(cup.name, cup.type)}
            onEdit={() => {
              close()
              drinkStore.edit(cup)
            }}
            onDelete={() => askDelete(cup)}
          />
        )}
        {tea && <TeaView key={tea.key} tea={tea} onOpen={openCup} onDrink={() => drink(tea.name, tea.type)} />}
        {friend && <FriendView key={friend.key} friend={friend} onOpen={openCup} onRemoved={close} />}
      </Sheet>

      <DrinkSheet />

      <Sheet open={!!toDelete} title="Удалить запись?" onClose={() => setToDelete(null)}>
        <p className="lead">«{toDelete?.name}» исчезнет вместе с отзывом и фото. Вернуть не получится.</p>
        {deleteError && (
          <p className="alert" role="alert">
            {deleteError}
          </p>
        )}
        <div className="pair">
          <button className="btn soft" onClick={() => setToDelete(null)}>
            Оставить
          </button>
          <button className="btn danger" onClick={remove}>
            Удалить
          </button>
        </div>
      </Sheet>
    </>
  )
}
