import { motion } from 'motion/react'
import { useId } from 'react'

interface Props<T extends string> {
  label: string
  options: readonly { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
  /** Long labels go in two columns, so they never leave their button. */
  columns?: number
}

/** One choice out of a few, the mark slides to the chosen one. */
export function Seg<T extends string>({ label, options, value, onChange, columns = options.length }: Props<T>) {
  const id = useId()
  return (
    <div className="seg" role="radiogroup" aria-label={label} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
      {options.map((option) => (
        <button key={option.id} type="button" role="radio" aria-checked={option.id === value} onClick={() => onChange(option.id)}>
          {option.id === value && <motion.i className="seg-mark" layoutId={id} transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  )
}
