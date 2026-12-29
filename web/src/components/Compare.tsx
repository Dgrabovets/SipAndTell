import type { CSSProperties } from 'react'

const MAX = 10

/** Two scores on one line from 1 to 10: a filled dot is the user, a ring in the friend's colour is the friend.
 *  The longer the line between them, the more they disagree. */
export function Compare({ mine, theirs, color }: { mine: number | null; theirs: number; color: string }) {
  const at = (score: number) => (score - 1) / (MAX - 1)
  const low = Math.min(mine ?? theirs, theirs)
  const high = Math.max(mine ?? theirs, theirs)
  return (
    <span className="compare" style={{ '--friend': color, '--from': at(low), '--to': at(high) } as CSSProperties} aria-hidden>
      <i className="compare-gap" />
      <i className="compare-them" style={{ '--at': at(theirs) } as CSSProperties} />
      {mine !== null && <i className="compare-me" style={{ '--at': at(mine) } as CSSProperties} />}
    </span>
  )
}

/** A round sign with the first letter of a friend. */
export function Face({ name, color }: { name: string; color: string }) {
  return (
    <span className="face" style={{ '--friend': color } as CSSProperties} aria-hidden>
      {name[0]}
    </span>
  )
}
