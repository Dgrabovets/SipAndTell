import type { CSSProperties } from 'react'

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
  const chosen = options.findIndex((option) => option.id === value)
  const place = { '--columns': columns, '--rows': Math.ceil(options.length / columns), '--column': chosen % columns, '--row': Math.floor(chosen / columns) }
  return (
    <div className="seg" role="radiogroup" aria-label={label} style={place as CSSProperties}>
      <i className="seg-mark" aria-hidden />
      {options.map((option) => (
        <button key={option.id} type="button" role="radio" aria-checked={option.id === value} onClick={() => onChange(option.id)}>
          {option.label}
        </button>
      ))}
    </div>
  )
}
