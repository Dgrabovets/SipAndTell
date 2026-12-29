import { useState, type ReactNode } from 'react'

/** The beginning of a long list and a button for the rest, so what goes after the list is not lost far below. */
export function Fold<T>({ items, limit, more, children }: { items: T[]; limit: number; more: (hidden: number) => string; children: (shown: T[]) => ReactNode }) {
  const [all, setAll] = useState(false)
  // One hidden line is not worth a button.
  const folded = !all && items.length > limit + 1

  return (
    <>
      {children(folded ? items.slice(0, limit) : items)}
      {folded && (
        <button className="text-btn" onClick={() => setAll(true)}>
          {more(items.length - limit)}
        </button>
      )}
    </>
  )
}
