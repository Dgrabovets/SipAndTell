import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { TEA_COLOR, TEA_TEXT, type TeaType } from '../data/cups'
import { haptics } from '../feedback'

const MAX = 10
/** A finger that moved less than this is still a tap. */
const TAP_PX = 6

/** Score from 1 to 10: tap a number or slide along the strip, tea fills it up to the finger.
 *  A vertical swipe that starts here scrolls the form and changes nothing. */
export function ScoreSlider({ value, type, onChange }: { value: number | null; type: TeaType; onChange: (score: number) => void }) {
  const strip = useRef<HTMLDivElement>(null)
  /** Where the finger went down, null when it is up. */
  const from = useRef<number | null>(null)
  const sliding = useRef(false)

  const set = (x: number) => {
    const box = strip.current!.getBoundingClientRect()
    const score = Math.min(MAX, Math.max(1, Math.ceil(((x - box.left) / box.width) * MAX)))
    if (score === value) return
    haptics.tick()
    onChange(score)
  }

  const down = (e: PointerEvent) => {
    from.current = e.clientX
    sliding.current = false
  }
  const move = (e: PointerEvent<HTMLElement>) => {
    if (from.current === null) return
    if (!sliding.current) {
      if (Math.abs(e.clientX - from.current) < TAP_PX) return
      sliding.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    set(e.clientX)
  }
  const up = (e: PointerEvent) => {
    if (from.current !== null) set(e.clientX)
    from.current = null
  }

  return (
    <div
      ref={strip}
      className="score"
      style={{ '--liquor': TEA_COLOR[type], '--on-liquor': TEA_TEXT[type], '--part': (value ?? 0) / MAX } as CSSProperties}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => (from.current = null)}
    >
      <input type="range" min={1} max={MAX} value={value ?? 1} aria-label="Оценка" aria-valuetext={value === null ? 'Без оценки' : `${value} из 10`} onChange={(e) => onChange(Number(e.target.value))} />
      <i className="score-fill" aria-hidden />
      {Array.from({ length: MAX }, (_, i) => (
        <span key={i} aria-hidden data-on={value !== null && i < value} data-now={value === i + 1}>
          {i + 1}
        </span>
      ))}
    </div>
  )
}
