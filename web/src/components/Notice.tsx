import type { ReactNode } from 'react'
import type { TeaType } from '../data/cups'
import { Cup } from './Cup'

interface Props {
  title: string
  children: ReactNode
  action?: { label: string; run: () => void }
  type?: TeaType | null
  /** Another picture instead of the empty cup. */
  art?: ReactNode
}

/** A screen with nothing on it yet, or a reason why: an empty cup, what happened and what to do. */
export function Notice({ title, children, action, type = null, art }: Props) {
  return (
    <div className="notice">
      {art ?? <Cup type={type} score={null} size={112} />}
      <h2>{title}</h2>
      <p>{children}</p>
      {action && (
        <button className="btn main" onClick={action.run}>
          {action.label}
        </button>
      )}
    </div>
  )
}
