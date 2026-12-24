import { describe, expect, it, vi } from 'vitest'

vi.mock('../telegram', () => ({ webApp: { initData: 'signed', initDataUnsafe: {} } }))

const evening = (n: number) => ({ id: `e${n}`, teaName: 'Сенча', teaType: 'Green', about: null, score: null, place: 'Home', time: 'Day', mood: [], effects: [], review: '', photos: [], drankAt: '2026-11-20T08:00:00+00:00', friends: [] })

let offline = false
let uploadFails = false
const calls: string[] = []
let posted: { id?: string } = {}
vi.stubGlobal('fetch', async (path: string, options?: RequestInit) => {
  calls.push(path)
  if (offline || (uploadFails && options?.method === 'PUT')) throw new TypeError('offline')
  if (options?.method === 'POST') posted = JSON.parse(options.body as string)
  if (options?.method === 'POST') return new Response(JSON.stringify({ id: 'new' }))
  const url = new URL(path, 'http://test')
  const offset = Number(url.searchParams.get('offset') ?? 0)
  const body =
    url.pathname === '/api/me' ? { id: 1, firstName: 'Я', inviteCode: 'c', isAdmin: false }
    : url.pathname === '/api/evenings' ? Array.from({ length: offset === 0 ? 200 : 3 }, (_, i) => evening(offset + i))
    : []
  return new Response(JSON.stringify(body))
})

describe('cupStore in server mode', () => {
  it('reads every page and keeps the data when a refresh fails', async () => {
    const { appState, cupStore } = await import('./store')
    const read = () => `${appState().status} ${appState().stale !== ''} ${appState().cups.length}`

    await cupStore.refresh()
    expect(calls).toContain('/api/evenings?limit=200&offset=200')
    expect(read()).toBe('ready false 203')

    offline = true
    await cupStore.refresh()
    expect(read()).toBe('ready true 203')

    // The session is saved when only its photo fails: saving again would make a second one.
    offline = false
    uploadFails = true
    const fields = { name: 'Сенча', type: 'Зелёный' as const, score: null, mood: [], effects: [], place: 'home' as const, time: 'day' as const, review: '' }
    await expect(cupStore.add(fields, { id: 'form', photos: { scene: new Blob(['jpeg']) } })).resolves.toBeUndefined()
    expect(posted.id).toBe('form')
    expect(calls).toContain('/api/evenings/new/photos/scene')
    expect(appState().stale).toContain('Фото не сохранилось')
  })
})
