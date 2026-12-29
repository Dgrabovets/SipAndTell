import { useEffect, useRef } from 'react'
import { BOWL, teaRadius } from '../data/cupShape'
import type { Cup as Session } from '../data/cups'
import { topMoods } from '../data/moods'
import { Cup } from './Cup'

/** How the surface of the tea moves: every point of the edge gets an offset from -1 to 1. */
type Motion = (phase: number, i: number) => number

interface Wave {
  motion: Motion
  /** How many times it swings and how long it takes to settle, seconds. */
  swings: number
  seconds: number
  /** Offset as a share of the radius. */
  amp: number
}

const POINTS = 10
const jitter: Motion = (phase, i) => (Math.sin(phase + i * 2.4) + 0.5 * Math.sin(phase * 2.3 + i * 1.7)) / 1.5

/** Motion of the tea for every mood, in AXES order: energy splashes once, joy bounces, curiosity runs round the cup,
 *  cosiness breathes, tiredness tilts slowly, sadness sinks, irritation jerks, anxiety trembles finely. */
const WAVES: Wave[] = [
  { motion: (p) => (1 - Math.cos(p)) / 2, swings: 3, seconds: 2.6, amp: 0.1 },
  { motion: (p, i) => Math.abs(Math.sin(p / 2 + (i * Math.PI) / 5)) * 2 - 1, swings: 4, seconds: 3.2, amp: 0.08 },
  { motion: (p, i) => Math.sin(p - (i * 2 * Math.PI) / POINTS), swings: 3, seconds: 4, amp: 0.1 },
  { motion: (p) => Math.sin(p), swings: 2.5, seconds: 5, amp: 0.06 },
  { motion: (p, i) => Math.sin(p) * Math.cos((i * 2 * Math.PI) / POINTS), swings: 1.5, seconds: 5, amp: 0.12 },
  { motion: (p) => -(1 - Math.cos(p)) / 2, swings: 1, seconds: 4.5, amp: 0.14 },
  { motion: jitter, swings: 7, seconds: 2.4, amp: 0.09 },
  { motion: jitter, swings: 14, seconds: 4, amp: 0.035 },
]

/** A closed smooth curve through points on a circle whose radius changes from point to point. */
function edge(radii: number[]): string {
  const at = (i: number): [number, number] => {
    const k = (i + POINTS) % POINTS
    const angle = (k * 2 * Math.PI) / POINTS - Math.PI / 2
    return [radii[k] * Math.cos(angle), radii[k] * Math.sin(angle)]
  }
  let d = `M${at(0).map((v) => v.toFixed(2)).join(' ')}`
  for (let i = 0; i < POINTS; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, ...c].map((v) => v.toFixed(2)).join(' ')}`
  }
  return `${d}Z`
}

/** The big cup of one session: the tea pours in and its surface settles in the way of the strongest mood. */
export function MoodCup({ session, size }: { session: Session; size: number }) {
  const path = useRef<SVGPathElement>(null)
  const { score, mood, type } = session
  const felt = mood.some((v) => v > 0)

  useEffect(() => {
    if (score === null || !path.current) return
    const full = teaRadius(score)
    const line = path.current
    const still = () => line.setAttribute('d', edge(Array(POINTS).fill(full)))
    if (!felt || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return still()

    const wave = WAVES[topMoods(mood)[0]]
    const start = performance.now()
    let id = 0
    const tick = (now: number) => {
      const part = (now - start) / (wave.seconds * 1000)
      if (part >= 1) return still()
      const poured = full * Math.min(1, 0.3 + part * 4)
      const strength = wave.amp * Math.sin(Math.PI * Math.min(1, part * 1.2)) * (1 - part * 0.4)
      const phase = part * wave.swings * 2 * Math.PI
      line.setAttribute('d', edge(Array.from({ length: POINTS }, (_, i) => Math.min(BOWL, poured * (1 + Math.max(0, strength) * wave.motion(phase, i))))))
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [score, mood, felt])

  return (
    <Cup type={type} score={score} size={size}>
      {score !== null && <path ref={path} className="cup-liquor" d={edge(Array(POINTS).fill(teaRadius(score)))} />}
    </Cup>
  )
}
