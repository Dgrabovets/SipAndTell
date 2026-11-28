import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { TEA_COLOR, type Cup, type TeaType } from '../data/cups'
import { progressOf } from '../data/progress'
import { useVariants } from '../variants/useVariants'

const TYPES = Object.keys(TEA_COLOR) as TeaType[]

/** Progress in two variants: a level by the number of different teas, or a collection of tea types. */
export function ProgressCard({ cups }: { cups: Cup[] }) {
  const { variants } = useVariants()
  const p = progressOf(cups)

  if (variants.progress === 'types') {
    return (
      <section className="stat-card" aria-label="Прогресс">
        <h3 className="block-title">Коллекция видов</h3>
        <ul className="progress-types">
          {TYPES.map((type) => (
            <li key={type} className={p.types.has(type) ? 'chip tinted' : 'chip untried'} style={{ '--tint': TEA_COLOR[type] } as CSSProperties}>
              {type}
              {!p.types.has(type) && <span className="sr-only">, ещё не пробовал</span>}
            </li>
          ))}
        </ul>
        <p className="hint-line">
          Видов: {p.types.size} из {TYPES.length}. Разных чаёв: {p.teas}.
        </p>
      </section>
    )
  }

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
