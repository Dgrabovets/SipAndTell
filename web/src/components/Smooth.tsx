import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

/** A wrapper that changes its height smoothly after its content. */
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
    <motion.div className="smooth" initial={false} animate={{ height }} transition={{ type: 'spring', stiffness: 420, damping: 44 }}>
      <div ref={inner}>{children}</div>
    </motion.div>
  )
}
