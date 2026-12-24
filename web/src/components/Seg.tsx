import { motion } from 'motion/react'

interface Props<T extends string> {
  label: string
  options: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
}

/** Segmented switch: the highlight slides to the chosen option. */
export function Seg<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <div className="seg" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} role="tab" aria-selected={value === o.id} onClick={() => onChange(o.id)}>
          {value === o.id && <motion.span className="seg-mark" layoutId="seg-mark" transition={{ type: 'spring', stiffness: 460, damping: 34 }} />}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  )
}
