import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { webApp } from '../telegram'
import { Icon } from './Icon'

interface Props {
  open: boolean
  title: string
  onClose: () => void
  /** One step back inside the sheet. Without it Back closes the sheet. */
  onBack?: () => void
  children: ReactNode
  /** Always the same height, for content that changes while the sheet is open. */
  tall?: boolean
  /** What the sheet shows now: another value scrolls it back to the top. */
  view?: string
}

/** Back actions of the open sheets, the last one is on top: only it reacts to Back and Escape. */
const stack: { current: () => void }[] = []

/** Dragged further down than this, or flicked faster, the sheet closes. */
const CLOSE_PX = 110
const CLOSE_SPEED = 600
const SPRING = { type: 'spring', stiffness: 420, damping: 40 } as const

/** A sheet from the bottom. The heading and the close button have their own row, so nothing lies over the content.
 *  Closed by the button, by dragging the heading down, by a tap outside, by Telegram's Back or by Escape. */
export function Sheet({ open, title, onClose, onBack, children, tall, view }: Props) {
  const controls = useDragControls()
  const sheet = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  // A sheet opened later lies above, whatever the order in the page.
  const [layer, setLayer] = useState(0)
  const [was, setWas] = useState(false)
  if (open !== was) {
    setWas(open)
    if (open) setLayer(stack.length)
  }

  // The newest action, so the listeners below are added once per opening and keep the order of the sheets.
  const back = useRef(onBack ?? onClose)
  useEffect(() => {
    back.current = onBack ?? onClose
  })

  useEffect(() => {
    if (!open) return
    stack.push(back)
    document.documentElement.classList.add('sheet-open')
    const go = () => {
      if (stack.at(-1) === back) back.current()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') go()
    }
    window.addEventListener('keydown', key)
    try {
      webApp.BackButton.show()
      webApp.BackButton.onClick(go)
    } catch {
      /* there is no Back button outside Telegram */
    }
    return () => {
      stack.splice(stack.indexOf(back), 1)
      if (stack.length === 0) document.documentElement.classList.remove('sheet-open')
      window.removeEventListener('keydown', key)
      try {
        webApp.BackButton.offClick(go)
        if (stack.length === 0) webApp.BackButton.hide()
      } catch {
        /* there is no Back button outside Telegram */
      }
    }
  }, [open])

  // The keyboard and a screen reader go into the sheet and return to where they were.
  useEffect(() => {
    if (!open) return
    const before = document.activeElement
    if (!sheet.current?.contains(before)) sheet.current?.focus({ preventScroll: true })
    return () => {
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    body.current?.scrollTo(0, 0)
  }, [view])

  return (
    <AnimatePresence>
      {open && (
        <div className="sheet-layer" style={{ zIndex: 20 + layer }}>
          <motion.div className="sheet-shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} />
          <motion.div
            ref={sheet}
            className={tall ? 'sheet tall' : 'sheet'}
            tabIndex={-1}
            role="dialog"
            aria-modal
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={SPRING}
            drag="y"
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.9 }}
            onDragEnd={(_, { offset, velocity }) => (offset.y > CLOSE_PX || velocity.y > CLOSE_SPEED) && onClose()}
          >
            <header className="sheet-head" onPointerDown={(e) => controls.start(e)}>
              {onBack && (
                <button className="icon-btn" aria-label="Назад" onClick={onBack}>
                  <Icon name="back" />
                </button>
              )}
              <h2>{title}</h2>
              <button className="icon-btn" aria-label="Закрыть" onClick={onClose}>
                <Icon name="close" />
              </button>
            </header>
            <div className="sheet-body" ref={body}>
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
