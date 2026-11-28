import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

/** A wrapper that changes height smoothly after its content. Used where the number of cards
 *  or the text length changes: the sheet adjusts quietly instead of jumping. */
export function Smooth({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | 'auto'>('auto')

  useEffect(() => {
    const el = inner.current
    if (!el) return
    const watch = new ResizeObserver(() => setHeight(el.offsetHeight))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  return (
    <motion.div className="smooth" initial={false} animate={{ height }} transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}>
      <div ref={inner} className="smooth-inner">
        {children}
      </div>
    </motion.div>
  )
}
