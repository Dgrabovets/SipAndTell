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
  /** Average of every score given, null when nobody rated it. */
  rating: number | null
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
    const scores = drunk.flatMap((c) => [...(c.score === null ? [] : [c.score]), ...c.friends.map((f) => f.score)])
    return { ...tea, key, count: drunk.length, rating: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null }
  })
}
