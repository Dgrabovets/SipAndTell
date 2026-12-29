import { EFFECT_LABELS, type Cup, type TeaType } from './cups'
import { mean } from './format'
import { byTea } from './teas'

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

/** The user's effect of one tea, averaged over its sessions. */
export interface TeaSide {
  key: string
  name: string
  type: TeaType
  values: number[]
}

/** Teas to compare `name` with: every other tea the user marked an effect for, once each. */
export const otherTeas = (cups: Cup[], name: string): TeaSide[] =>
  [...byTea(cups)].flatMap(([key, sessions]) => {
    const { mine } = teaEffects(sessions)
    return mine && key !== name.toLowerCase() ? [{ key, name: sessions[0].name, type: sessions[0].type, values: mine }] : []
  })

/** What a person may want from tea, in EFFECT_LABELS order. Nobody wants to be made nervous. */
const WISHES = ['Взбодриться', 'Успокоиться', 'Согреться', 'Собрать мысли', 'Расслабиться', 'Поднять настроение']

/** For every wish the user's own strongest tea. A wish no tea answers noticeably is left out. */
export function bestFor(cups: Cup[]): { wish: string; tea: TeaSide }[] {
  const teas = otherTeas(cups, '')
  return WISHES.flatMap((wish, axis) => {
    const tea = [...teas].sort((a, b) => b.values[axis] - a.values[axis])[0]
    return tea && tea.values[axis] >= NOTICEABLE ? [{ wish, tea }] : []
  })
}

/** Marked names from the strongest, in lower case: "уютно, немного грустно" without the weights. */
export const wordsOf = (labels: string[], values: number[], from = 0.01) =>
  labels
    .map((label, i) => ({ label: label.toLowerCase(), strength: values[i] }))
    .filter((e) => e.strength >= from)
    .sort((a, b) => b.strength - a.strength)
    .map((e) => e.label)

/** Text for sharing one session: the tea, the score, the noticeable effects from the strongest, the review. */
export function shareText(cup: Cup): string {
  const rating = cup.score === null ? '' : `, ${cup.score} из 10`
  const felt = wordsOf(EFFECT_LABELS, cup.effects['Ты'], NOTICEABLE)
  const effect = felt.length ? ` Эффект: ${felt.join(', ')}.` : ''
  return `Пил ${cup.name}${rating}.${effect} ${cup.review}`.trim()
}
