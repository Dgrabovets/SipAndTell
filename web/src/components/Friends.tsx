import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { YOU_COLOR, type Cup } from '../data/cups'

const oneDecimal = (n: number) => n.toLocaleString('ru-RU', { maximumFractionDigits: 1 })

/** The user, when they rated the tea, followed by the friends. */
const everyone = (cup: Cup): { name: string; score: number; color: string }[] => [...(cup.score === null ? [] : [{ name: 'Ты', score: cup.score, color: YOU_COLOR }]), ...cup.friends]

/** Marks on the scale: you and every friend in their own colour. Equal scores are spread so they do not overlap. */
function marksOf(cup: Cup) {
  const all = everyone(cup).sort((a, b) => a.score - b.score)
  return all.map((m) => {
    const same = all.filter((o) => o.score === m.score)
    return { ...m, shift: (same.indexOf(m) - (same.length - 1) / 2) * 14 }
  })
}

/** Comparison with friends: one scale from 0 to 10 with coloured marks and a small legend. */
export function Friends({ cup }: { cup: Cup }) {
  const average = cup.friends.reduce((sum, f) => sum + f.score, 0) / (cup.friends.length || 1)
  const diff = (cup.score ?? 0) - average
  const note = cup.friends.length === 0 ? 'Друзья пока не оценили этот чай' : cup.score === null ? 'Ты не оценил этот чай' : Math.abs(diff) < 0.5 ? 'Оценки почти совпали' : diff > 0 ? `Ты щедрее друзей на ${oneDecimal(diff)}` : `Друзья щедрее тебя на ${oneDecimal(-diff)}`

  return (
    <section className="friends" aria-label="Оценки друзей">
      <div className="scale">
        <div className="scale-line" />
        {marksOf(cup).map((m, i) => (
          <motion.span
            key={m.name}
            className="scale-mark"
            style={{ '--c': m.color, marginLeft: m.shift } as CSSProperties}
            initial={{ left: '0%' }}
            animate={{ left: `${m.score * 10}%` }}
            transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.25 + i * 0.1 }}
          >
            <i />
          </motion.span>
        ))}
        <div className="scale-ticks" aria-hidden>
          <span>0</span>
          <span>5</span>
          <span>10</span>
        </div>
      </div>
      <p className="mood-caption">{note}</p>
      <ul className="legend">
        {everyone(cup).map((m) => (
          <li key={m.name} style={{ '--c': m.color } as CSSProperties}>
            <i />
            <span>{m.name}</span>
            <b>{m.score}</b>
          </li>
        ))}
      </ul>
    </section>
  )
}
