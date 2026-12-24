import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import type { Cup } from '../data/cups'
import { progressOf } from '../data/progress'

/** Progress: a level by the number of different teas and the way to the next one. */
export function ProgressCard({ cups }: { cups: Cup[] }) {
  const p = progressOf(cups)

  return (
    <section className="stat-card" aria-label="Прогресс">
      <h3 className="block-title">{p.level}</h3>
      <span className="eff-track progress-track">
        <motion.i style={{ '--c': 'var(--primary)' } as CSSProperties} initial={{ width: 0 }} animate={{ width: `${p.share * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16 }} />
      </span>
      <p className="hint-line">
        Разных чаёв: {p.teas}. {p.next ? `До уровня «${p.next.name}» новых чаёв: ${p.next.left}.` : 'Это высший уровень.'}
      </p>
    </section>
  )
}
