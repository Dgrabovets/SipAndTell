import { motion } from 'motion/react'
import { useState, type CSSProperties } from 'react'
import { Bars } from '../components/Effects'
import { MoodBlock } from '../components/mood/MoodBlock'
import { ProgressCard } from '../components/ProgressCard'
import { Seg } from '../components/Seg'
import { AXES } from '../data/moods'
import { PLACE_LABELS, TEA_CHART, TEA_COLOR, TIME_LABELS, type Cup, type TeaType } from '../data/cups'
import { teaEffects } from '../data/effects'
import { mean, oneDecimal } from '../data/format'
import { PERIODS, columnsOf, countByType, within, type Period } from '../data/period'
import { useCups } from '../data/store'
import { sharedRatings } from '../data/teas'

/** Room for the blocks of one column, and the usual block with the gap under it. */
const STACK_PX = 60
const BLOCK_PX = 12
const GAP_PX = 3
const scoresOf = (list: Cup[]) => list.flatMap((c) => (c.score === null ? [] : [c.score]))

const SHARE_COLORS = ['#f2a33a', '#b78cf5', '#7ed957', '#ff5a8a']

/** Share bar: segments by the number of sessions, labels with percentages below. */
function Share({ items }: { items: { label: string; count: number }[] }) {
  const total = items.reduce((s, i) => s + i.count, 0) || 1
  return (
    <>
      <div className="share" role="img" aria-label={items.map((i) => `${i.label}: ${i.count}`).join(', ')}>
        {items.map((item, k) => (
          <motion.i key={item.label} style={{ background: SHARE_COLORS[k % SHARE_COLORS.length] }} initial={{ flexGrow: 0 }} animate={{ flexGrow: item.count }} transition={{ type: 'spring', stiffness: 100, damping: 16, delay: k * 0.08 }} />
        ))}
      </div>
      <ul className="share-legend">
        {items.map((item, k) => (
          <li key={item.label} style={{ '--c': SHARE_COLORS[k % SHARE_COLORS.length] } as CSSProperties}>
            <i />
            {item.label} <b>{Math.round((item.count / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </>
  )
}

/** Blocks of one column: a block per cup on a day chart, a part per tea type on the year chart. */
function blocksOf(cups: Cup[], period: Period, fullest: number): { type: TeaType; height: number }[] {
  if (period === 'all') return countByType(cups).map(([type, n]) => ({ type, height: Math.max(2, (n / fullest) * STACK_PX - GAP_PX) }))
  // A very busy day gets thinner blocks instead of a column that leaves the card.
  const height = Math.min(BLOCK_PX, Math.max(1, STACK_PX / cups.length - GAP_PX))
  return cups.map((c) => ({ type: c.type, height }))
}

/** "Charts" screen for a chosen period: sessions by day, scores by type, mood map, time and place, comparison with friends. */
export function StatsScreen() {
  const all = useCups()
  const [period, setPeriod] = useState<Period>('fortnight')
  const [today] = useState(() => new Date())

  if (all.length === 0) {
    return (
      <>
        <h1 className="title">Графики</h1>
        <p className="empty">
          <b>Пока нечего показывать</b>
          Выпей первый чай, и здесь появятся графики.
        </p>
      </>
    )
  }

  const cups = within(all, period, today)
  const columns = columnsOf(cups, period, today)
  const fullest = Math.max(1, ...columns.map((c) => c.cups.length))

  const types = [...new Set(cups.map((c) => c.type))].map((type) => {
    const list = cups.filter((c) => c.type === type)
    return { type, count: list.length, avg: mean(scoresOf(list)) }
  })

  // A session without mood marks says nothing about the mood.
  const felt = cups.filter((c) => c.mood.some((v) => v > 0))
  const meanMood = AXES.map((_, i) => mean(felt.map((c) => c.mood[i])) ?? 0)
  const count = <K extends string>(pick: (c: Cup) => K, labels: Record<K, string>) => (Object.keys(labels) as K[]).map((k) => ({ label: labels[k], count: cups.filter((c) => pick(c) === k).length })).filter((i) => i.count > 0)

  const ownEffects = teaEffects(cups).mine
  const shared = sharedRatings(cups)
  // The user's score counts once per tea, however many friends rated it.
  const mine = mean([...new Map(shared.map((s) => [s.cup.id, s.mine])).values()]) ?? 0
  const theirs = mean(shared.map((s) => s.friend.score)) ?? 0
  const diff = mine - theirs

  const blocks = (
    <>
      <section className="stat-card">
        <h3 className="block-title">{PERIODS.find((p) => p.id === period)!.title}</h3>
        <div className="bars14" key={period} style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }}>
          {columns.map((column, k) => (
            <div key={column.key} className="week-col">
              <span className="week-stack">
                {blocksOf(column.cups, period, fullest).map((block, i) => (
                  <motion.i key={i} style={{ background: TEA_CHART[block.type], height: block.height }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.2 + k * 0.03 + i * 0.05, type: 'spring', stiffness: 300, damping: 20 }} />
                ))}
              </span>
              <small>{column.label}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="stat-card">
        <h3 className="block-title">Средняя оценка по типам</h3>
        {types.map(({ type, count: n, avg }, k) => (
          <div className="type-row" key={type}>
            <span>
              {type} <small>{n}</small>
            </span>
            <span className="eff-track">
              <motion.i style={{ '--c': TEA_CHART[type as TeaType] ?? TEA_COLOR[type as TeaType] } as CSSProperties} initial={{ width: 0 }} animate={{ width: `${(avg ?? 0) * 10}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16, delay: k * 0.06 }} />
            </span>
            <b>{oneDecimal(avg)}</b>
          </div>
        ))}
      </section>

      {ownEffects && (
        <section className="stat-card">
          <h3 className="block-title">Как на тебя действует чай</h3>
          <Bars series={[{ name: 'Ты', color: '#f2a33a', values: ownEffects }]} />
        </section>
      )}

      {meanMood.some((v) => v > 0) && (
        <section className="stat-card">
          <h3 className="block-title">Какое у тебя настроение за чаем</h3>
          <MoodBlock mood={meanMood} />
        </section>
      )}

      <section className="stat-card">
        <h3 className="block-title">Когда</h3>
        <Share items={count((c) => c.time, TIME_LABELS)} />
        <h3 className="block-title second">Где</h3>
        <Share items={count((c) => c.place, PLACE_LABELS)} />
      </section>

      {shared.length > 0 && (
        <section className="stat-card">
          <h3 className="block-title">Ты и друзья</h3>
          <div className="type-row">
            <span>Ты</span>
            <span className="eff-track">
              <motion.i style={{ '--c': '#f2a33a' } as CSSProperties} initial={{ width: 0 }} animate={{ width: `${mine * 10}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16 }} />
            </span>
            <b>{oneDecimal(mine)}</b>
          </div>
          <div className="type-row">
            <span>Друзья</span>
            <span className="eff-track">
              <motion.i style={{ '--c': '#b78cf5' } as CSSProperties} initial={{ width: 0 }} animate={{ width: `${theirs * 10}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.08 }} />
            </span>
            <b>{oneDecimal(theirs)}</b>
          </div>
          <p className="hint-line">{Math.abs(diff) < 0.3 ? 'Оцениваете почти одинаково.' : diff > 0 ? `Ты щедрее друзей на ${oneDecimal(diff)}.` : `Друзья щедрее тебя на ${oneDecimal(-diff)}.`}</p>
        </section>
      )}
    </>
  )

  return (
    <>
      <h1 className="title">Графики</h1>
      <p className="subtitle">Твой чай в цифрах</p>

      <ProgressCard cups={all} />

      <div className="period">
        <Seg label="Период" options={PERIODS} value={period} onChange={setPeriod} />
      </div>
      {cups.length === 0 && (
        <p className="empty">
          <b>За это время чаепитий нет</b>
          Выбери период подлиннее.
        </p>
      )}
      {cups.length > 0 && blocks}
    </>
  )
}
