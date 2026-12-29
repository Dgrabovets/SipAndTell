import { friendColor } from './api'
import type { Cup } from './cups'
import { mean, oneDecimal } from './format'
import { sharedRatings } from './teas'

/** A tea both people rated. */
export interface Pair {
  cup: Cup
  mine: number
  theirs: number
}

export interface FriendRow {
  key: string | number
  /** Telegram identifier, only for friends from the server. */
  id?: number
  name: string
  color: string
  /** The latest teas first. */
  pairs: Pair[]
}

/** Friends with the teas both rated. With a server the list comes from it, so a new friend is listed before any shared tea. */
export function friendRows(cups: Cup[], serverFriends: { id: number; firstName: string }[]): FriendRow[] {
  const rows = new Map<string | number, FriendRow>()
  for (const f of serverFriends) rows.set(f.id, { key: f.id, id: f.id, name: f.firstName, color: friendColor(f.id), pairs: [] })
  // A friend who rated only teas the user did not score is listed too.
  for (const f of cups.flatMap((c) => c.friends)) {
    const key = f.id ?? f.name
    if (!rows.has(key)) rows.set(key, { key, id: f.id, name: f.name, color: f.color, pairs: [] })
  }
  for (const { cup, mine, friend } of sharedRatings(cups)) rows.get(friend.id ?? friend.name)!.pairs.push({ cup, mine, theirs: friend.score })
  return [...rows.values()]
}

/** A smaller difference between two averages is not worth words. */
const SAME = 0.5

/** Who is more generous, in one sentence. */
export function verdict(friend: FriendRow): string {
  if (friend.pairs.length === 0) return 'Пока нет чая, который оценили вы оба'
  const diff = mean(friend.pairs.map((p) => p.mine - p.theirs))!
  if (Math.abs(diff) < SAME) return 'Оцениваете почти одинаково'
  return diff > 0 ? `Ты щедрее в среднем на ${oneDecimal(diff)}` : `${friend.name} щедрее в среднем на ${oneDecimal(-diff)}`
}
