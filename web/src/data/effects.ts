import { EFFECT_LABELS, type Cup } from './cups'
import { mean } from './format'

/** An effect marked from this strength up is worth naming in words. */
const NOTICEABLE = 0.5

const marked = (values: number[]) => values.some((v) => v > 0)

/** Average of several effect sets, axis by axis. */
export const averageEffects = (list: number[][]) => EFFECT_LABELS.map((_, axis) => mean(list.map((values) => values[axis] ?? 0)) ?? 0)

/** How tea works over several sessions, `sessions` newest first. The user's side averages their sessions, the friends' side
 *  takes each friend once, from the newest session. Sessions without marks do not count, a side with none is null. */
export function teaEffects(sessions: Cup[]) {
  const latest: Record<string, number[]> = Object.assign({}, ...[...sessions].reverse().map((c) => c.effects))
  delete latest['Ты']
  const mine = sessions.map((c) => c.effects['Ты']).filter(marked)
  const friends = Object.values(latest).filter(marked)
  return { mine: mine.length ? averageEffects(mine) : null, friends: friends.length ? averageEffects(friends) : null }
}

/** Text for sharing one session: the tea, the score, the noticeable effects from the strongest, the review. */
export function shareText(cup: Cup): string {
  const rating = cup.score === null ? '' : `, ${cup.score} из 10`
  const felt = EFFECT_LABELS.map((label, i) => ({ label: label.toLowerCase(), strength: cup.effects['Ты'][i] }))
    .filter((e) => e.strength >= NOTICEABLE)
    .sort((a, b) => b.strength - a.strength)
    .map((e) => e.label)
  const effect = felt.length ? ` Эффект: ${felt.join(', ')}.` : ''
  return `Пил ${cup.name}${rating}.${effect} ${cup.review}`.trim()
}
