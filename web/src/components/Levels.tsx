import type { CSSProperties } from 'react'
import { haptics } from '../feedback'

/** Four strength steps: none, a little, noticeable, strong. */
const STEPS = [
  { value: 0, word: 'нет' },
  { value: 0.35, word: 'немного' },
  { value: 0.65, word: 'заметно' },
  { value: 0.95, word: 'сильно' },
]
const stepOf = (v: number) => (v < 0.15 ? 0 : v < 0.5 ? 1 : v < 0.8 ? 2 : 3)

/** Buttons for feelings: every tap makes one stronger, the fourth tap clears it. The fill shows the strength. */
export function Levels({ labels, values, onChange }: { labels: string[]; values: number[]; onChange: (values: number[]) => void }) {
  return (
    <>
      <div className="levels">
        {labels.map((label, i) => {
          const step = stepOf(values[i])
          return (
            <button
              key={label}
              type="button"
              className="level"
              aria-label={`${label}: ${STEPS[step].word}`}
              style={{ '--part': step / (STEPS.length - 1) } as CSSProperties}
              onClick={() => {
                haptics.tick()
                onChange(values.map((v, k) => (k === i ? STEPS[(step + 1) % STEPS.length].value : v)))
              }}
            >
              <span>{label}</span>
            </button>
          )
        })}
      </div>
      <p className="hint">Нажимай ещё, чтобы усилить: немного, заметно, сильно, снова пусто.</p>
    </>
  )
}
