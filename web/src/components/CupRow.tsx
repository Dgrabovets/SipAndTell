import type { ReactNode } from 'react'
import type { TeaType } from '../data/cups'
import { Cup } from './Cup'

interface Props {
  type: TeaType
  score: number | null
  title: string
  detail: ReactNode
  /** Shown on the right, the score itself by default. */
  value?: ReactNode
  onOpen: () => void
}

/** A row of any tea list: the cup, the name, a line about it and the score. */
export function CupRow({ type, score, title, detail, value = score, onOpen }: Props) {
  return (
    <button className="row" onClick={onOpen}>
      <Cup type={type} score={score} />
      <span className="row-text">
        <b>{title}</b>
        <small>{detail}</small>
      </span>
      {value !== null && <span className="row-value">{value}</span>}
    </button>
  )
}
