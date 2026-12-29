import type { ReactNode } from 'react'
import type { TeaType } from '../data/cups'
import { Cup } from './Cup'

/** A screen with nothing on it yet, or a reason why: an empty cup, what happened and what to do. */
export function Notice({ title, children, action, type = null }: { title: string; children: ReactNode; action?: { label: string; run: () => void }; type?: TeaType | null }) {
  return (
    <div className="notice">
      <Cup type={type} score={null} size={112} />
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
