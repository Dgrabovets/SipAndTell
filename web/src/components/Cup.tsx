import type { CSSProperties, ReactNode } from 'react'
import { BOWL, PUDDLE, teaRadius } from '../data/cupShape'
import { TEA_COLOR, type TeaType } from '../data/cups'

interface Props {
  /** null while the tea is not chosen. */
  type: TeaType | null
  /** null: the cup is empty, only a trace of tea is left on the bottom. */
  score: number | null
  size?: number
  /** Another drawing of the tea instead of the still one. */
  children?: ReactNode
}

/** A cup seen from above, the sign of the whole app: the colour is the tea type, the level is the score.
 *  It repeats what is written next to it, so it is hidden from screen readers. */
export function Cup({ type, score, size = 44, children }: Props) {
  return (
    <svg className="cup" viewBox="-32 -32 64 64" width={size} height={size} style={{ '--liquor': type ? TEA_COLOR[type] : 'var(--ink-2)' } as CSSProperties} aria-hidden>
      <circle className="cup-rim" r="31" />
      <circle className="cup-ring" r="27.5" />
      <circle className="cup-bowl" r={BOWL} />
      {type && score === null && <circle className="cup-trace" r={PUDDLE + 2} />}
      {children ?? <circle className="cup-liquor" r={BOWL} style={{ transform: `scale(${score === null ? 0 : teaRadius(score) / BOWL})` }} />}
    </svg>
  )
}
