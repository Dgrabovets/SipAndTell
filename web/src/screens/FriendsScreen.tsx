import { motion } from 'motion/react'
import { useState, type CSSProperties } from 'react'
import { Icon } from '../components/Icon'
import { failureText, friendColor, serverMode } from '../data/api'
import type { Cup } from '../data/cups'
import { mean, oneDecimal } from '../data/format'
import { cupStore, useAppState } from '../data/store'
import { sharedRatings } from '../data/teas'

/** Bot user name for invite links, set at build time with VITE_BOT_USERNAME. */
const BOT = import.meta.env.VITE_BOT_USERNAME as string | undefined


interface FriendRow {
  id?: number
  name: string
  color: string
  /** Teas both people rated. */
  pairs: { cup: Cup; mine: number; theirs: number }[]
}

/** Friends with the teas both rated. With a server the list comes from it, so a new friend is listed before any shared tea. */
function rowsOf(cups: Cup[], serverFriends: { id: number; firstName: string }[] | null): FriendRow[] {
  const rows = new Map<string | number, FriendRow>()
  for (const f of serverFriends ?? []) rows.set(f.id, { id: f.id, name: f.firstName, color: friendColor(f.id), pairs: [] })
  // A friend who rated only teas the user did not score is listed too.
  for (const f of cups.flatMap((c) => c.friends)) {
    const key = f.id ?? f.name
    if (!rows.has(key)) rows.set(key, { id: f.id, name: f.name, color: f.color, pairs: [] })
  }
  for (const { cup, mine, friend } of sharedRatings(cups)) rows.get(friend.id ?? friend.name)!.pairs.push({ cup, mine, theirs: friend.score })
  return [...rows.values()]
}

/** The "Friends" screen: an invite link and a comparison of average scores with every friend. */
export function FriendsScreen() {
  const { cups, friends, profile } = useAppState()
  const rows = rowsOf(cups, serverMode() ? friends : null)
  const [copied, setCopied] = useState(false)
  const [removing, setRemoving] = useState<number | null>(null)
  const [error, setError] = useState('')
  const link = BOT && profile ? `https://t.me/${BOT}?startapp=${profile.inviteCode}` : null

  const copy = async () => {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* the clipboard is unavailable, the link is on the screen */
    }
  }

  return (
    <>
      <h1 className="title">Друзья</h1>
      <p className="subtitle">Сравни, кто как оценивает чай</p>

      <motion.button className="glass-btn primary invite" whileTap={{ scale: 0.96 }} onClick={copy} disabled={!link}>
        <Icon name="share" />
        {copied ? 'Ссылка скопирована' : 'Пригласить друга'}
      </motion.button>
      <p className="hint-line invite-link">{link ?? 'Ссылка появится, когда будет бот'}</p>

      {rows.length === 0 && (
        <p className="empty">
          <b>Здесь пока никого нет</b>
          Отправь другу ссылку, и вы увидите оценки друг друга.
        </p>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <ul className="list friend-cards">
        {rows.map((f, i) => {
          const mine = mean(f.pairs.map((p) => p.mine)) ?? 0
          const theirs = mean(f.pairs.map((p) => p.theirs)) ?? 0
          const diff = mine - theirs
          return (
            <motion.li key={f.id ?? f.name} className="friend-card" style={{ '--c': f.color } as CSSProperties} initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.08, type: 'spring', stiffness: 260, damping: 24 }}>
              <span className="friend-avatar">{f.name[0]}</span>
              <div className="friend-body">
                <b>{f.name}</b>
                {f.pairs.length === 0 ? (
                  <small>Общих оценённых чаёв пока нет</small>
                ) : (
                  <>
                    <small>
                      Общих чаёв: {f.pairs.length}. Последний: {f.pairs[0].cup.name}
                    </small>
                    <div className="friend-bars" role="img" aria-label={`Средняя оценка: ты ${oneDecimal(mine)}, ${f.name} ${oneDecimal(theirs)}`}>
                      <span>
                        <motion.i className="you" initial={{ width: 0 }} animate={{ width: `${mine * 10}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.2 }} />
                        <em>{oneDecimal(mine)}</em>
                      </span>
                      <span>
                        <motion.i initial={{ width: 0 }} animate={{ width: `${theirs * 10}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.3 }} />
                        <em>{oneDecimal(theirs)}</em>
                      </span>
                    </div>
                    <small>{Math.abs(diff) < 0.5 ? 'Оцениваете почти одинаково' : diff > 0 ? `Ты щедрее на ${oneDecimal(diff)}` : `${f.name} щедрее на ${oneDecimal(-diff)}`}</small>
                  </>
                )}
                {serverMode() && f.id !== undefined && (
                  <button
                    className="friend-remove"
                    onClick={() => {
                      if (removing !== f.id) return setRemoving(f.id!)
                      setError('')
                      cupStore.removeFriend(f.id!).catch((e) => {
                        setRemoving(null)
                        setError(failureText(e, 'Не получилось убрать из друзей. Попробуй ещё раз.'))
                      })
                    }}
                  >
                    {removing === f.id ? 'Нажми ещё раз, чтобы удалить' : 'Убрать из друзей'}
                  </button>
                )}
              </div>
            </motion.li>
          )
        })}
      </ul>
    </>
  )
}
