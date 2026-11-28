import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { CountUp } from './CountUp'

const RING = 22
const CIRCUMFERENCE = 2 * Math.PI * RING

/** Цвет по оценке: высокая зелёная, средняя янтарная, низкая красная. */
function toneOf(value: number): string {
  return value >= 8 ? 'var(--tea-green)' : value >= 6 ? 'var(--primary)' : '#d0685a'
}

interface Props {
  /** null draws an empty ring with a dash. */
  value: number | null
  delay?: number
  /** Кольцо или полукруг. */
  shape?: 'ring' | 'arc'
  /** Размер в пикселях, по умолчанию 56. */
  size?: number
}

/** Оценка из десяти: число внутри кольца или полукруга, цвет зависит от оценки. */
export function Score({ value, delay = 0, shape = 'ring', size = 56 }: Props) {
  const label = value === null ? 'Без оценки' : `Оценка ${value} из 10`
  const share = (value ?? 0) / 10
  const style = { '--size': `${size}px`, '--ring-color': toneOf(value ?? 0) } as CSSProperties

  if (shape === 'arc') {
    return (
      <span className="score-ring score-arc" style={style} role="img" aria-label={label}>
        <svg viewBox="-28 -20 56 40" aria-hidden>
          <path className="ring-track" d="M -22 10 A 22 22 0 0 1 22 10" />
          <motion.path className="ring-fill arc" d="M -22 10 A 22 22 0 0 1 22 10" initial={{ pathLength: 0 }} animate={{ pathLength: share }} transition={{ duration: 1.1, delay, ease: [0.2, 0.8, 0.2, 1] }} />
        </svg>
        <b>{value === null ? '–' : <CountUp to={value} delay={delay} />}</b>
      </span>
    )
  }

  return (
    <span className="score-ring" style={style} role="img" aria-label={label}>
      <svg viewBox="-28 -28 56 56" aria-hidden>
        <circle className="ring-track" r={RING} />
        <motion.circle
          className="ring-fill"
          r={RING}
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - share) }}
          transition={{ duration: 1.1, delay, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </svg>
      <b>{value === null ? '–' : <CountUp to={value} delay={delay} />}</b>
    </span>
  )
}
