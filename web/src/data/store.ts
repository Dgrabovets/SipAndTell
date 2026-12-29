import { useSyncExternalStore } from 'react'
import { webApp } from '../telegram'
import { ApiError, NO_ABOUT, TYPE_TO_SERVER, failureText, request, requestAll, requestBlob, serverMode, toCup, upperFirst, type DraftDto, type EveningDto, type FriendDto, type ProfileDto, type TeaDto } from './api'
import { CUPS as SEED, type Cup, type Daytime, type Place, type TeaType } from './cups'
import { PHOTO_KINDS, dataUrlOf, type PhotoChanges, type PhotoKind } from './photos'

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
  /** `closed`: the person has no invite. `outside`: the published app was opened without Telegram. */
  status: 'loading' | 'ready' | 'error' | 'closed' | 'outside'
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
  return [...SEED].sort(byNewest)
}

function byNewest(a: Cup, b: Cup): number {
  return +b.date - +a.date || b.id.localeCompare(a.id, 'en', { numeric: true })
}

const EMPTY: State = { cups: [], status: 'loading', stale: '', profile: null, friends: [], drafts: [], catalog: [], pending: [] }

/** The demo on browser storage is for development. In the published app it would look like a real diary and lose the entries. */
function initial(): State {
  if (serverMode()) return EMPTY
  return import.meta.env.DEV ? { ...EMPTY, status: 'ready', cups: loadLocal() } : { ...EMPTY, status: 'outside' }
}

let state: State = initial()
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
    if (turn !== latest) return
    if (error instanceof ApiError && error.status === 403) return set({ status: 'closed' })
    // Data already on the screen stays there: only the first load shows the error screen.
    set(state.status === 'ready' ? { stale: failureText(error, 'Не удалось обновить данные.') } : { status: 'error' })
  }
}

/** Accepts the invite the app was opened with, then loads the data. The invite goes first: without it a new person is not let in. */
async function start() {
  const code = webApp.initDataUnsafe?.start_param
  if (code) {
    try {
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

const photoKey = (id: string, kind: PhotoKind) => `sipandtell.photo.${id}.${kind}`
const PHOTO_FAILED = 'Фото не сохранилось. Добавь его ещё раз в правке чаепития.'

/** Stores the photo changes of a session that is already saved, so a failure is reported and never thrown. */
async function savePhotos(id: string, changes: PhotoChanges): Promise<boolean> {
  try {
    for (const [kind, file] of Object.entries(changes) as [PhotoKind, Blob | null][]) {
      if (!serverMode()) {
        if (file) localStorage.setItem(photoKey(id, kind), await dataUrlOf(file))
        else localStorage.removeItem(photoKey(id, kind))
      } else if (file) {
        const data = new FormData()
        data.append('file', file, 'photo.jpg')
        await request('PUT', `/api/evenings/${id}/photos/${kind}`, data)
      } else {
        await request('DELETE', `/api/evenings/${id}/photos/${kind}`)
      }
    }
    return true
  } catch {
    return false
  }
}

/** Photos the demo really has in browser storage. */
function localPhotos(id: string): PhotoKind[] {
  try {
    return PHOTO_KINDS.filter((kind) => localStorage.getItem(photoKey(id, kind)) !== null)
  } catch {
    return []
  }
}

async function reloadAfter(photosSaved: boolean) {
  await reload()
  if (!photosSaved) set({ stale: PHOTO_FAILED })
}

/** What else is known about a new session. */
export interface NewCup {
  /** Made once per form: the server saves a repeated request into the same session. */
  id?: string
  /** For a session saved later than it happened, the server takes the current time otherwise. */
  drankAt?: string
  /** The bot draft the session comes from: the server removes it and keeps its photo. */
  draftId?: string
  photos?: PhotoChanges
}

/** The user's tea sessions and everything around them. With a server every change goes there first and the data is read again.
 *  Actions reject when the server refuses, so the caller can keep the form open. */
export const cupStore = {
  async add(fields: CupFields, { id: formId, drankAt, draftId, photos = {} }: NewCup = {}) {
    if (serverMode()) {
      const { id } = await request<{ id: string }>('POST', '/api/evenings', { ...body(fields), id: formId, newTeaName: fields.name, newTeaType: TYPE_TO_SERVER[fields.type], drankAt, draftId })
      return reloadAfter(await savePhotos(id, photos))
    }
    const known = state.cups.find((c) => c.name.toLowerCase() === fields.name.toLowerCase())
    const { effects, ...rest } = fields
    const id = String(Date.now())
    const saved = await savePhotos(id, photos)
    setLocal([...state.cups, { ...rest, id, photos: localPhotos(id), friends: [], date: drankAt ? new Date(drankAt) : new Date(), about: known?.about ?? NO_ABOUT, effects: { Ты: effects } }])
    if (!saved) set({ stale: PHOTO_FAILED })
  },
  /** Changes what was written about a session. The tea itself stays. */
  async update(cup: Cup, fields: CupFields, photos: PhotoChanges = {}) {
    if (serverMode()) {
      await request('PUT', `/api/evenings/${cup.id}`, body(fields))
      return reloadAfter(await savePhotos(cup.id, photos))
    }
    const { effects, name: _name, type: _type, ...rest } = fields
    const saved = await savePhotos(cup.id, photos)
    setLocal(state.cups.map((c) => (c.id === cup.id ? { ...c, ...rest, photos: localPhotos(c.id), effects: { ...c.effects, Ты: effects } } : c)))
    if (!saved) set({ stale: PHOTO_FAILED })
  },
  async remove(id: string) {
    if (serverMode()) {
      await request('DELETE', `/api/evenings/${id}`)
      return reload()
    }
    await savePhotos(id, Object.fromEntries(PHOTO_KINDS.map((kind) => [kind, null])))
    setLocal(state.cups.filter((c) => c.id !== id))
  },
  /** The file of a session's photo. */
  async photo(id: string, kind: PhotoKind): Promise<Blob> {
    if (serverMode()) return requestBlob(`/api/evenings/${id}/photos/${kind}`)
    return (await fetch(localStorage.getItem(photoKey(id, kind))!)).blob()
  },
  /** The photo the bot saved with a draft. */
  draftPhoto: (id: string) => requestBlob(`/api/drafts/${id}/photo`),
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
    return start()
  },
  /** Reads the data again without hiding what is on the screen. The demo has nothing to read, the notice just goes. */
  refresh: async () => (serverMode() ? reload() : set({ stale: '' })),
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const appState = () => state
export const useAppState = () => useSyncExternalStore(subscribe, appState)
export const useCups = () => useAppState().cups
/** Whether AI answers are samples. The demo has no profile and no AI either. */
export const useAiSimulated = () => useAppState().profile?.aiSimulated ?? true
