import { AnimatePresence, motion } from 'motion/react'
import { useId, useState, type ReactNode } from 'react'

/** A heading with a short summary that opens its content below. Closed parts keep a long screen short. */
export function Part({ title, summary, mark, children }: { title: string; summary: string; mark?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()

  return (
    <section className="part">
      <button type="button" className="part-head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span>
          <b>{title}</b> {mark}
          <small>{summary}</small>
        </span>
        <svg className="chevron" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 9.5l6 6 6-6" />
        </svg>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={id} className="part-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 42 }}>
            <div>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
