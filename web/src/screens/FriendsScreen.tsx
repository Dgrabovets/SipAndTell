import { useState } from 'react'
import { Compare, Face } from '../components/Compare'
import { Icon } from '../components/Icon'
import { serverMode } from '../data/api'
import { mean, oneDecimal } from '../data/format'
import { verdict, type FriendRow } from '../data/friends'
import { useAppState } from '../data/store'
import { openShare } from '../telegram'

/** Bot user name for invite links, set at build time with VITE_BOT_USERNAME. */
const BOT = import.meta.env.VITE_BOT_USERNAME as string | undefined
const INVITE = 'Веду чайный дневник в Sip & Tell. Заходи, сравним, кому что нравится.'
const COPIED_MS = 2000

/** Friends: whose taste is close to yours. A friend opens with every tea you both rated. */
export function FriendsScreen({ friends, onOpen }: { friends: FriendRow[]; onOpen: (friend: FriendRow) => void }) {
  const { profile } = useAppState()
  const [copied, setCopied] = useState(false)
  const link = BOT && profile ? `https://t.me/${BOT}?startapp=${profile.inviteCode}` : null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link!)
      setCopied(true)
      setTimeout(() => setCopied(false), COPIED_MS)
    } catch {
      /* the clipboard is unavailable, the link can still be sent */
    }
  }

  return (
    <>
      <h1>Друзья</h1>
      {friends.length === 0 && <p className="lead">Позови друга, и вы увидите оценки друг друга на одних и тех же чаях. Отзывы, фото и настроение останутся у тебя.</p>}

      <ul className="friends">
        {friends.map((f) => {
          const mine = mean(f.pairs.map((p) => p.mine))
          const theirs = mean(f.pairs.map((p) => p.theirs))
          return (
            <li key={f.key}>
              <button onClick={() => onOpen(f)}>
                <Face name={f.name} color={f.color} />
                <span className="row-text">
                  <b>{f.name}</b>
                  <small>{verdict(f)}</small>
                </span>
                {theirs !== null && (
                  <span className="friend-line" role="img" aria-label={`В среднем ты ${oneDecimal(mine)}, ${f.name} ${oneDecimal(theirs)}`}>
                    <Compare mine={mine} theirs={theirs} color={f.color} />
                    <span>
                      {oneDecimal(mine)} и {oneDecimal(theirs)}
                    </span>
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      {link ? (
        <div className="invite">
          <button className="btn main" onClick={() => openShare(link, INVITE)}>
            <Icon name="invite" />
            Позвать друга
          </button>
          <button className="btn soft" onClick={copy}>
            <Icon name={copied ? 'check' : 'copy'} />
            {copied ? 'Ссылка скопирована' : 'Скопировать ссылку'}
          </button>
        </div>
      ) : (
        <p className="hint">{serverMode() ? 'Приглашения заработают, когда у бота появится имя.' : 'Демо: приглашать друзей можно в Telegram.'}</p>
      )}
    </>
  )
}
