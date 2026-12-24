import type { Cup, TeaAbout, TeaType } from './cups'

/** A tea known from the shared catalog. */
export interface ListedTea {
  name: string
  type: TeaType
  about: TeaAbout
  pending: boolean
}

/** A catalog row: the tea with what is known from the diary. */
export interface Tea extends ListedTea {
  key: string
  count: number
  /** Average of the user's scores and one score per friend, null when nobody rated it. */
  rating: number | null
}

/** Every session of a tea carries the friends' latest ratings, so each friend is taken once, from the newest session.
 *  `sessions` are newest first. */
const friendsOf = (sessions: Cup[]) => [...new Map([...sessions].reverse().flatMap((c) => c.friends).map((f) => [f.id ?? f.name, f])).values()]

/** A tea the user scored and a friend rated. */
export interface SharedRating {
  /** The user's latest scored session of the tea. */
  cup: Cup
  mine: number
  friend: Cup['friends'][number]
}

/** Sessions by tea, the key is the name in lower case. The order of `cups` is kept. */
export function byTea(cups: Cup[]): Map<string, Cup[]> {
  const teas = new Map<string, Cup[]>()
  for (const cup of cups) {
    const key = cup.name.toLowerCase()
    teas.set(key, [...(teas.get(key) ?? []), cup])
  }
  return teas
}

/** Teas rated by both, once per tea and friend. `cups` are newest first, so is the result. */
export function sharedRatings(cups: Cup[]): SharedRating[] {
  return [...byTea(cups).values()].flatMap((sessions) => {
    const cup = sessions.find((c) => c.score !== null)
    return cup ? friendsOf(sessions).map((friend) => ({ cup, mine: cup.score!, friend })) : []
  })
}

/** Joins the shared catalog with the user's sessions by tea name. A tea from the diary only is pending while it has no reference text. */
export function teasOf(cups: Cup[], listed: ListedTea[]): Tea[] {
  const rows = new Map<string, { tea: ListedTea; cups: Cup[] }>()
  for (const tea of listed) rows.set(tea.name.toLowerCase(), { tea, cups: [] })
  for (const cup of cups) {
    const key = cup.name.toLowerCase()
    const row = rows.get(key) ?? { tea: { name: cup.name, type: cup.type, about: cup.about, pending: cup.about.origin === '' }, cups: [] }
    row.cups.push(cup)
    rows.set(key, row)
  }

  return [...rows].map(([key, { tea, cups: drunk }]) => {
    const scores = [...drunk.flatMap((c) => (c.score === null ? [] : [c.score])), ...friendsOf(drunk).map((f) => f.score)]
    return { ...tea, key, count: drunk.length, rating: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null }
  })
}
