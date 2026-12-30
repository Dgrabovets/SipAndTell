import { motion } from 'motion/react'
import { useState, type CSSProperties } from 'react'
import { EFFECT_LABELS, SAME_TYPE, TEA_CHART, type Cup, type TeaType } from '../data/cups'
import { averageEffects, otherTeas, teaEffects, type TeaSide } from '../data/effects'
import { useCups } from '../data/store'
import { byTea } from '../data/teas'
import { Seg } from './Seg'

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

interface ComparisonProps {
  /** The user's side of the "with another tea" mode, null when they marked nothing. */
  own: { name: string; type: TeaType; values: number[] } | null
  both: Series[]
  caption: string
  others: TeaSide[]
}

/** Two modes: the user next to the friends' average, and the user's effect compared with another tea. */
function Comparison({ own, both, caption, others }: ComparisonProps) {
  const [asked, setMode] = useState<Mode>('both')
  const [picked, setPicked] = useState<string | null>(null)
  // There is nothing to compare with while the user marked only this tea.
  const other = own ? (others.find((t) => t.key === picked) ?? others[0]) : undefined
  const versus = asked === 'versus' && own && other
  const series: Series[] = versus
    ? [
        { name: own.name, color: TEA_CHART[own.type], values: own.values },
        { name: other.name, color: own.type === other.type ? SAME_TYPE : TEA_CHART[other.type], values: other.values },
      ]
    : both

  return (
    <>
      <Seg label="Что показать" options={MODES.filter((m) => m.id === 'both' || other)} value={versus ? 'versus' : 'both'} onChange={setMode} />

      {versus && (
        <div className="versus-pick" role="group" aria-label="С каким чаем сравнить">
          {others.map((t) => (
            <button key={t.key} aria-pressed={t.key === other.key} onClick={() => setPicked(t.key)}>
              {t.name}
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
      <p className="mood-caption">{versus ? 'Твои ощущения от двух чаёв рядом.' : caption}</p>
    </>
  )
}

const youBar = (values: number[]): Series => ({ name: 'Ты', color: YOU_BAR, values })
const friendsBar = (values: number[]): Series => ({ name: 'Друзья', color: FRIENDS_BAR, values })

/** "Effect" tab of one session. */
export function EffectTab({ cup }: { cup: Cup }) {
  const cups = useCups()
  const mine = cup.effects['Ты']
  const friendNames = Object.keys(cup.effects).filter((n) => n !== 'Ты')
  const both = friendNames.length ? [youBar(mine), friendsBar(averageEffects(friendNames.map((n) => cup.effects[n])))] : [youBar(mine)]
  const caption = friendNames.length ? `Друзья, которых посчитали: ${friendNames.join(', ')}.` : 'Друзья пока не отметили, как подействовал этот чай.'

  return (
    <div className="details effect-tab">
      <Comparison own={{ name: cup.name, type: cup.type, values: mine }} both={both} caption={caption} others={otherTeas(cups, cup.name)} />
    </div>
  )
}

/** How one tea works on the user and on the friends, over every session of it. Nothing marked: nothing is shown. */
export function TeaEffect({ name, type }: { name: string; type: TeaType }) {
  const cups = useCups()
  const { mine, friends } = teaEffects(byTea(cups).get(name.toLowerCase()) ?? [])
  const both = [...(mine ? [youBar(mine)] : []), ...(friends ? [friendsBar(friends)] : [])]
  if (both.length === 0) return null

  return (
    <section className="details effect-tab" aria-label="Эффект чая">
      <h3 className="block-title">Как действует этот чай</h3>
      <Comparison own={mine && { name, type, values: mine }} both={both} caption="Среднее по всем чаепитиям с этим чаем." others={otherTeas(cups, name)} />
    </section>
  )
}
