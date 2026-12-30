import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { webApp } from '../telegram'
import { Icon } from './Icon'
import { flowRippleInto } from './spawnRipple'

interface Props {
  open: boolean
  label: string
  onClose: () => void
  children: ReactNode
  /** Tea colour: the sheet is tinted with it, like the card. */
  tint?: string
  /** Narrow sheet (calendar): on a wide screen it does not stretch to full width. */
  narrow?: boolean
  /** Where the card ripple enters the sheet: from the top or the bottom. */
  rippleFrom?: 'top' | 'bottom'
}

/** Close actions of the open sheets, the last one is on top: only it reacts to Back and Escape. */
const stack: { current: () => void }[] = []

/** Glass sheet sliding up from the bottom. Closed by the cross, by swiping down the grip or by tapping the backdrop.
 *  The ripple of a tapped card flows into it when it opens. */
export function GlassSheet({ open, label, onClose, children, tint, narrow, rippleFrom = 'top' }: Props) {
  const controls = useDragControls()
  const sheet = useRef<HTMLDivElement>(null)

  // The newest close action, so the listeners below are added once per opening and keep the order of the sheets.
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  // Telegram's system Back button and Escape close the top sheet, the app has no second back arrow.
  useEffect(() => {
    if (!open) return
    stack.push(close)
    const back = () => {
      if (stack.at(-1) === close) close.current()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') back()
    }
    window.addEventListener('keydown', key)
    try {
      webApp.BackButton.show()
      webApp.BackButton.onClick(back)
    } catch {
      /* there is no Back button outside Telegram */
    }
    return () => {
      stack.splice(stack.indexOf(close), 1)
      window.removeEventListener('keydown', key)
      try {
        webApp.BackButton.offClick(back)
        if (stack.length === 0) webApp.BackButton.hide()
      } catch {
        /* there is no Back button outside Telegram */
      }
    }
  }, [open])

  useEffect(() => {
    if (open && sheet.current) flowRippleInto(sheet.current, rippleFrom)
  }, [open, rippleFrom])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={sheet}
            className={['sheet', tint && 'tinted', narrow && 'narrow'].filter(Boolean).join(' ')}
            role="dialog"
            aria-label={label}
            style={{ '--dot': tint } as CSSProperties}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            drag="y"
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => info.offset.y > 120 && onClose()}
          >
            <div className="sheet-grip-area" onPointerDown={(e) => controls.start(e)}>
              <div className="sheet-grip" aria-hidden />
            </div>
            <button className="close-btn" aria-label="Закрыть" onClick={onClose}>
              <Icon name="close" />
            </button>
            <div className="sheet-body">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
