import { useSyncExternalStore } from 'react'
import { webApp } from '../telegram'
import { NO_ABOUT, TYPE_TO_SERVER, failureText, request, requestAll, serverMode, toCup, upperFirst, type DraftDto, type EveningDto, type FriendDto, type ProfileDto, type TeaDto } from './api'
import { CUPS as SEED, type Cup, type Daytime, type Place, type TeaType } from './cups'

const KEY = 'sipandtell.cups.v2'

/** What a person fills in about one tea session. */
export interface CupFields {
  name: string
  type: TeaType
  score: number | null
  mood: number[]
  effects: number[]
  place: Place
  time: Daytime
  review: string
}

export interface State {
  cups: Cup[]
  status: 'loading' | 'ready' | 'error'
  /** Why the last refresh failed, empty when it did not: the data on the screen is from before. */
  stale: string
  /** Only in server mode. */
  profile: ProfileDto | null
  friends: FriendDto[]
  drafts: DraftDto[]
  catalog: TeaDto[]
  pending: TeaDto[]
}

type Stored = Omit<Cup, 'date'> & { date: string }

/** Demo cups from browser storage. When it is empty or broken the sample cups are used. */
function loadLocal(): Cup[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Stored[] | null
    if (Array.isArray(saved) && saved.every((c) => c.about && c.effects)) return saved.map((c) => ({ ...c, date: new Date(c.date) }))
  } catch {
    /* storage is unavailable or broken */
  }
  return SEED
}

const byNewest = (a: Cup, b: Cup) => +b.date - +a.date || b.id.localeCompare(a.id, 'en', { numeric: true })

const EMPTY: State = { cups: [], status: 'loading', stale: '', profile: null, friends: [], drafts: [], catalog: [], pending: [] }
let state: State = serverMode() ? EMPTY : { ...EMPTY, status: 'ready', cups: loadLocal() }
const listeners = new Set<() => void>()

function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

function setLocal(cups: Cup[]) {
  const sorted = [...cups].sort(byNewest)
  try {
    localStorage.setItem(KEY, JSON.stringify(sorted))
  } catch {
    /* without storage everything works until a reload */
  }
  set({ cups: sorted })
}

/** Number of the newest reload: an older answer that arrives late is dropped. */
let latest = 0

/** Reads everything the screens need from the server. */
async function reload() {
  const turn = ++latest
  try {
    // The profile goes first: it creates the user, which the other requests rely on.
    const profile = await request<ProfileDto>('GET', '/api/me')
    const [evenings, friends, drafts, catalog, pending] = await Promise.all([
      requestAll<EveningDto>('/api/evenings', 200),
      request<FriendDto[]>('GET', '/api/friends'),
      request<DraftDto[]>('GET', '/api/drafts'),
      requestAll<TeaDto>('/api/catalog', 100),
      profile.isAdmin ? request<TeaDto[]>('GET', '/api/moderation/teas') : Promise.resolve([]),
    ])
    if (turn === latest) set({ status: 'ready', stale: '', profile, cups: evenings.map(toCup).sort(byNewest), friends, drafts, catalog, pending })
  } catch (error) {
    // Data already on the screen stays there: only the first load shows the error screen.
    if (turn === latest) set(state.status === 'ready' ? { stale: failureText(error, 'Не удалось обновить данные.') } : { status: 'error' })
  }
}

/** Accepts the invite the app was opened with, then loads the data. */
async function start() {
  const code = webApp.initDataUnsafe?.start_param
  if (code) {
    try {
      await request('GET', '/api/me')
      await request('POST', '/api/friends/accept', { code })
    } catch {
      /* an old or own invite is ignored */
    }
  }
  await reload()
}

if (serverMode()) void start()

const body = (fields: CupFields) => ({
  score: fields.score,
  place: upperFirst(fields.place),
  time: upperFirst(fields.time),
  mood: fields.mood,
  effects: fields.effects,
  review: fields.review,
})

/** The user's tea sessions and everything around them. With a server every change goes there first and the data is read again.
 *  Actions reject when the server refuses, so the caller can keep the form open. */
export const cupStore = {
  /** `drankAt` is given for a session saved later than it happened, the server takes the current time otherwise. */
  async add(fields: CupFields, drankAt?: string) {
    if (serverMode()) {
      await request('POST', '/api/evenings', { ...body(fields), newTeaName: fields.name, newTeaType: TYPE_TO_SERVER[fields.type], drankAt })
      return reload()
    }
    const known = state.cups.find((c) => c.name.toLowerCase() === fields.name.toLowerCase())
    const { effects, ...rest } = fields
    setLocal([...state.cups, { ...rest, id: String(Date.now()), friends: [], date: new Date(), about: known?.about ?? NO_ABOUT, effects: { Ты: effects } }])
  },
  /** Changes what was written about a session. The tea itself stays. */
  async update(cup: Cup, fields: CupFields) {
    if (serverMode()) {
      await request('PUT', `/api/evenings/${cup.id}`, body(fields))
      return reload()
    }
    const { effects, name: _name, type: _type, ...rest } = fields
    setLocal(state.cups.map((c) => (c.id === cup.id ? { ...c, ...rest, effects: { ...c.effects, Ты: effects } } : c)))
  },
  async remove(id: string) {
    if (serverMode()) {
      await request('DELETE', `/api/evenings/${id}`)
      return reload()
    }
    setLocal(state.cups.filter((c) => c.id !== id))
  },
  async removeDraft(id: string) {
    await request('DELETE', `/api/drafts/${id}`)
    return reload()
  },
  async removeFriend(id: number) {
    await request('DELETE', `/api/friends/${id}`)
    return reload()
  },
  async moderate(teaId: string, approve: boolean) {
    await request('POST', `/api/moderation/teas/${teaId}/${approve ? 'approve' : 'reject'}`)
    return reload()
  },
  retry() {
    set({ status: 'loading' })
    return reload()
  },
  /** Reads the data again without hiding what is on the screen. */
  refresh: reload,
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const appState = () => state
export const useAppState = () => useSyncExternalStore(subscribe, appState)
export const useCups = () => useAppState().cups
