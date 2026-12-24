import { webApp } from '../telegram'
import type { Cup, Daytime, Place, TeaAbout, TeaType } from './cups'
import type { PhotoKind } from './photos'

const DEV_KEY = 'sipandtell.initData'

/** Launch data Telegram signed for this user. In development it can be put into localStorage to work with a local server. */
export function initData(): string {
  if (webApp.initData) return webApp.initData
  if (!import.meta.env.DEV) return ''
  try {
    return localStorage.getItem(DEV_KEY) ?? ''
  } catch {
    return ''
  }
}

/** With launch data the app works with the server, without it the app is a demo on browser storage. */
export const serverMode = () => initData() !== ''

export class ApiError extends Error {
  readonly status: number
  constructor(status: number) {
    super(`HTTP ${status}`)
    this.status = status
  }
}

/** What to tell the person about a failed request. Telegram's launch data is accepted for 24 hours. */
export function failureText(error: unknown, fallback: string): string {
  const status = error instanceof ApiError ? error.status : 0
  if (status === 401) return 'Вход устарел. Открой дневник заново из бота.'
  if (status === 429) return 'Слишком много запросов подряд. Подожди немного и попробуй ещё раз.'
  return fallback
}

/** One request to the API with the Telegram signature. A body that is FormData is sent as a file upload. */
async function send(method: string, path: string, body?: unknown): Promise<Response> {
  const form = body instanceof FormData
  const response = await fetch(path, {
    method,
    headers: { Authorization: `tma ${initData()}`, ...(body === undefined || form ? {} : { 'Content-Type': 'application/json' }) },
    body: body === undefined ? undefined : form ? body : JSON.stringify(body),
  })
  if (!response.ok) throw new ApiError(response.status)
  return response
}

/** A request with a JSON answer, possibly an empty one. */
export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const text = await (await send(method, path, body)).text()
  return (text ? JSON.parse(text) : undefined) as T
}

/** A file from the API. */
export const requestBlob = async (path: string) => (await send('GET', path)).blob()

/** Reads a whole list: the server limits one answer to `size` items. */
export async function requestAll<T>(path: string, size: number): Promise<T[]> {
  const all: T[] = []
  for (;;) {
    const page = await request<T[]>('GET', `${path}?limit=${size}&offset=${all.length}`)
    all.push(...page)
    if (page.length < size) return all
  }
}

export type ServerTeaType = 'Oolong' | 'Green' | 'Puer' | 'Black' | 'White'

export const TYPE_FROM_SERVER: Record<ServerTeaType, TeaType> = { Oolong: 'Улун', Green: 'Зелёный', Puer: 'Пуэр', Black: 'Чёрный', White: 'Белый' }
export const TYPE_TO_SERVER = Object.fromEntries(Object.entries(TYPE_FROM_SERVER).map(([server, local]) => [local, server])) as Record<TeaType, ServerTeaType>

export interface EveningDto {
  id: string
  teaName: string
  teaType: ServerTeaType
  about: TeaAbout | null
  score: number | null
  place: string
  time: string
  mood: number[]
  effects: number[]
  review: string
  drankAt: string
  photos: string[]
  friends: { userId: number; name: string; score: number | null; effects: number[] }[]
}

export interface TeaDto {
  id: string
  name: string
  type: ServerTeaType
  status: 'Pending' | 'Confirmed' | 'Rejected'
  about: TeaAbout | null
}

export interface ProfileDto {
  id: number
  firstName: string
  inviteCode: string
  isAdmin: boolean
  /** No real AI model is connected: its answers are samples and are shown as samples. */
  aiSimulated: boolean
}

export interface FriendDto {
  id: number
  firstName: string
}

export interface DraftDto {
  id?: string
  /** When the file was sent to the bot. */
  createdAt?: string
  hasPhoto?: boolean
  teaName: string | null
  teaType: ServerTeaType | null
  score: number | null
  place: string | null
  time: string | null
  mood: number[] | null
  effects: number[] | null
  review: string | null
}

const FRIEND_COLORS = ['#6fb7e0', '#b58be6', '#e68ba6', '#7fd1b9', '#e6c36f', '#9aa7f0']

/** A friend keeps the same colour everywhere, chosen by the identifier. */
export const friendColor = (userId: number) => FRIEND_COLORS[Math.abs(userId) % FRIEND_COLORS.length]

export const NO_ABOUT: TeaAbout = { origin: '', brew: '', notes: [], text: 'Справку подготовим, когда чай пройдёт проверку.', effect: '', caffeine: '' }

/** Server enums are capitalised, the client keeps them in lower case. */
export const lower = <T extends string>(value: string) => value.toLowerCase() as T
export const upperFirst = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

/** A tea session from the server in the shape the screens use. Friends with the same first name get a number. */
export function toCup(dto: EveningDto): Cup {
  // "Ты" is the user's own key in the effects, a friend with that name is numbered.
  const seen = new Map<string, number>([['Ты', 1]])
  const friends = dto.friends.map((f) => {
    const count = (seen.get(f.name) ?? 0) + 1
    seen.set(f.name, count)
    return { ...f, name: count > 1 ? `${f.name} ${count}` : f.name }
  })

  return {
    id: dto.id,
    name: dto.teaName,
    type: TYPE_FROM_SERVER[dto.teaType],
    score: dto.score,
    mood: dto.mood,
    place: lower<Place>(dto.place),
    time: lower<Daytime>(dto.time),
    review: dto.review,
    date: new Date(dto.drankAt),
    photos: dto.photos.map((kind) => lower<PhotoKind>(kind)),
    about: dto.about ?? NO_ABOUT,
    friends: friends.flatMap((f) => (f.score === null ? [] : [{ id: f.userId, name: f.name, score: f.score, color: friendColor(f.userId) }])),
    effects: { Ты: dto.effects, ...Object.fromEntries(friends.map((f) => [f.name, f.effects])) },
  }
}
