import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useRef, type ReactNode } from 'react'
import { Icon } from './Icon'

const OPEN = -140
/** Dragged or flicked further than this, the row stays open. */
const STAY_PX = -48
const STAY_SPEED = -400

/** A row that is swiped left to reveal "Edit" and "Delete". The same actions are in the opened session, the swipe is a shortcut. */
export function SwipeRow({ children, onEdit, onDelete }: { children: ReactNode; onEdit: () => void; onDelete: () => void }) {
  const x = useMotionValue(0)
  // Hidden buttons must not be reachable by keyboard or by a screen reader.
  const visibility = useTransform(x, (v) => (v < -2 ? 'visible' : 'hidden'))
  const dragged = useRef(false)
  const settle = (to: number) => animate(x, to, { type: 'spring', stiffness: 500, damping: 42 })
  const run = (action: () => void) => () => {
    settle(0)
    action()
  }

  return (
    <div className="swipe">
      <motion.div className="swipe-actions" style={{ visibility }}>
        <button aria-label="Изменить" onClick={run(onEdit)}>
          <Icon name="edit" />
        </button>
        <button className="danger" aria-label="Удалить" onClick={run(onDelete)}>
          <Icon name="trash" />
        </button>
      </motion.div>
      <motion.div
        className="swipe-face"
        drag="x"
        dragDirectionLock
        style={{ x }}
        dragConstraints={{ left: OPEN, right: 0 }}
        dragElastic={0.08}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={(_, { velocity }) => {
          settle(x.get() < STAY_PX || velocity.x < STAY_SPEED ? OPEN : 0)
          setTimeout(() => (dragged.current = false), 60)
        }}
        onClickCapture={(e) => {
          if (!dragged.current && x.get() === 0) return
          // The tap ends the swipe or closes an open row, it does not open the session.
          e.stopPropagation()
          if (!dragged.current) settle(0)
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}
