import { SHAPES, SOURCE } from '../icons/shapes'

export type IconName = keyof typeof SHAPES

/** An outline icon that moves when its button is pressed or hovered. A label is always near it, the icon only decorates. */
export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg className={`pxi pxi-${SOURCE[name]}`} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {SHAPES[name]}
    </svg>
  )
}
