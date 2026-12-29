import type { CSSProperties } from 'react'
import { EFFECT_LABELS } from '../data/cups'

/** One side of the comparison: whose values and in which colour. */
export interface Series {
  name: string
  color: 'you' | 'them'
  values: number[]
}

/** Weaker than this is the same as nothing, as on the buttons of the form. */
const FELT = 0.15

/** Effects as bars, the strongest first. An effect nobody felt is not shown. */
export function Bars({ series }: { series: Series[] }) {
  const axes = EFFECT_LABELS.map((label, axis) => ({ label, axis, strongest: Math.max(...series.map((s) => s.values[axis])) }))
    .filter((a) => a.strongest >= FELT)
    .sort((a, b) => series[0].values[b.axis] - series[0].values[a.axis])

  return (
    <div className="bars">
      {series.length > 1 && (
        <p className="legend">
          {series.map((s) => (
            <span key={s.name} data-side={s.color}>
              {s.name}
            </span>
          ))}
        </p>
      )}
      {axes.map(({ label, axis }) => (
        <div className="bar" key={label}>
          <span>{label}</span>
          <span className="bar-lines">
            {series.map((s) => (
              <i key={s.name} data-side={s.color} role="img" aria-label={`${s.name}: ${Math.round(s.values[axis] * 10)} из 10`} style={{ '--part': s.values[axis] } as CSSProperties} />
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}
