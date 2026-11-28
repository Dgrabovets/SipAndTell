import { motion } from 'motion/react'
import { useState, type CSSProperties } from 'react'
import { EFFECT_LABELS, SAME_TYPE, TEA_CHART, type Cup } from '../data/cups'
import { averageEffects, teaEffects } from '../data/effects'
import { useCups } from '../data/store'

/** One series on the chart: whose values, in which colour and with which label. */
interface Series {
  name: string
  color: string
  values: number[]
}

type Mode = 'both' | 'versus'

const MODES: { id: Mode; label: string }[] = [
  { id: 'both', label: 'Ты и друзья' },
  { id: 'versus', label: 'С другим чаем' },
]

/** Colours of the "You and friends" mode: yours amber, the friends' average lilac. */
const YOU_BAR = '#f2a33a'
const FRIENDS_BAR = '#b78cf5'

/** A number out of ten with one decimal: averages must not be rounded to integers. */
const tenths = (v: number) => (v * 10).toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** One pair of bars per effect with a thin line between effects. The length springs to the value, the number out of ten on the right. */
export function Bars({ series }: { series: Series[] }) {
  return (
    <div className="eff-bars">
      {EFFECT_LABELS.map((label, a) => (
        <div className="eff-bar" key={label}>
          <span>{label}</span>
          <div className="eff-lines">
            {series.map((s) => (
              <span className="eff-line" key={s.name}>
                <span className="eff-track">
                  <motion.i style={{ '--c': s.color } as CSSProperties} initial={{ width: 0 }} animate={{ width: `${s.values[a] * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16, delay: a * 0.05 }} />
                </span>
                <em>{tenths(s.values[a])}</em>
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/** "Effect" tab. Two modes: your rating next to the friends' average, and your rating compared with another tea.
 *   */
export function EffectTab({ cup }: { cup: Cup }) {
  const [asked, setMode] = useState<Mode>('both')
  const others = useCups().filter((c) => c.id !== cup.id)
  const [pickedId, setPickedId] = useState<string | null>(null)
  // There is no other session when this is the only one.
  const other: Cup | undefined = others.find((c) => c.id === pickedId) ?? others[0]
  const friendNames = Object.keys(cup.effects).filter((n) => n !== 'Ты')
  const mode: Mode = asked === 'versus' && other ? 'versus' : 'both'
  const mine = cup.effects['Ты']
  const hasFriends = friendNames.length > 0

  const series: Series[] =
    mode === 'both'
      ? [{ name: 'Ты', color: YOU_BAR, values: mine }, ...(hasFriends ? [{ name: 'Друзья', color: FRIENDS_BAR, values: averageEffects(friendNames.map((n) => cup.effects[n])) }] : [])]
      : [
          { name: cup.name, color: TEA_CHART[cup.type], values: mine },
          { name: other!.name, color: cup.type === other!.type ? SAME_TYPE : TEA_CHART[other!.type], values: other!.effects['Ты'] },
        ]

  const caption = mode === 'both' ? (hasFriends ? `Друзья, которых посчитали: ${friendNames.join(', ')}.` : 'Друзья пока не отметили, как подействовал этот чай.') : 'Твои ощущения от двух чаёв рядом.'

  return (
    <div className="details effect-tab">
      <div className="seg" role="tablist" aria-label="Что показать">
        {MODES.filter((m) => m.id === 'both' || other).map((m) => (
          <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => setMode(m.id)}>
            {mode === m.id && <motion.span className="seg-mark" layoutId="seg-mark" transition={{ type: 'spring', stiffness: 460, damping: 34 }} />}
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      {mode === 'versus' && other && (
        <div className="versus-pick" role="group" aria-label="С каким чаем сравнить">
          {others.map((c) => (
            <button key={c.id} aria-pressed={c.id === other.id} onClick={() => setPickedId(c.id)}>
              {c.name}
            </button>
          ))}
        </div>
      )}

      <p className="versus-names">
        {series.map((s) => (
          <span key={s.name} style={{ '--c': s.color } as CSSProperties}>
            {s.name}
          </span>
        ))}
      </p>
      <Bars series={series} />
      <p className="mood-caption">{caption}</p>
    </div>
  )
}

/** How one tea works on the user and on the friends, over every session of it. Nothing marked: nothing is shown. */
export function TeaEffect({ sessions }: { sessions: Cup[] }) {
  const { mine, friends } = teaEffects(sessions)
  const series: Series[] = [...(mine ? [{ name: 'Ты', color: YOU_BAR, values: mine }] : []), ...(friends ? [{ name: 'Друзья', color: FRIENDS_BAR, values: friends }] : [])]
  if (series.length === 0) return null

  return (
    <section className="details effect-tab" aria-label="Эффект чая">
      <h3 className="block-title">Как действует этот чай</h3>
      <p className="versus-names">
        {series.map((s) => (
          <span key={s.name} style={{ '--c': s.color } as CSSProperties}>
            {s.name}
          </span>
        ))}
      </p>
      <Bars series={series} />
    </section>
  )
}
