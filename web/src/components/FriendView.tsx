import { useState } from 'react'
import { failureText } from '../data/api'
import type { Cup } from '../data/cups'
import { verdict, type FriendRow } from '../data/friends'
import { cupStore } from '../data/store'
import { Compare, Face } from './Compare'

/** One friend: every tea both rated, the biggest arguments first. */
export function FriendView({ friend, onOpen, onRemoved }: { friend: FriendRow; onOpen: (cup: Cup) => void; onRemoved: () => void }) {
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')
  const pairs = [...friend.pairs].sort((a, b) => Math.abs(b.mine - b.theirs) - Math.abs(a.mine - a.theirs))

  const remove = () => {
    setError('')
    cupStore
      .removeFriend(friend.id!)
      .then(onRemoved)
      .catch((e) => setError(failureText(e, 'Не получилось убрать из друзей. Попробуй ещё раз.')))
  }

  return (
    <article className="view">
      <div className="hero friend">
        <Face name={friend.name} color={friend.color} />
        <p>{verdict(friend)}</p>
      </div>

      {pairs.length > 0 && (
        <section>
          <h3>Где спорите больше всего</h3>
          <ul className="duels">
            {pairs.map(({ cup, mine, theirs }) => (
              <li key={cup.id}>
                <button onClick={() => onOpen(cup)} aria-label={`${cup.name}: ты ${mine}, ${friend.name} ${theirs}`}>
                  <b>{cup.name}</b>
                  <Compare mine={mine} theirs={theirs} color={friend.color} />
                  <span>
                    {mine} и {theirs}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="muted">Синяя точка и первая оценка твои.</p>
        </section>
      )}

      {friend.id !== undefined && (
        <section>
          {error && (
            <p className="alert" role="alert">
              {error}
            </p>
          )}
          {asking ? (
            <>
              <p>Вы перестанете видеть оценки друг друга, а старые ссылки-приглашения вас обоих перестанут работать.</p>
              <div className="pair">
                <button className="btn soft" onClick={() => setAsking(false)}>
                  Оставить
                </button>
                <button className="btn danger" onClick={remove}>
                  Убрать
                </button>
              </div>
            </>
          ) : (
            <button className="text-btn danger" onClick={() => setAsking(true)}>
              Убрать из друзей
            </button>
          )}
        </section>
      )}
    </article>
  )
}
