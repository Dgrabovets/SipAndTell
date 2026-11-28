import { describe, expect, it, vi } from 'vitest'

vi.mock('../telegram', () => ({ webApp: { initData: 'signed', initDataUnsafe: {} } }))

const evening = (n: number) => ({ id: `e${n}`, teaName: 'Сенча', teaType: 'Green', about: null, score: null, place: 'Home', time: 'Day', mood: [], effects: [], review: '', drankAt: '2026-11-20T08:00:00+00:00', friends: [] })

let offline = false
const calls: string[] = []
vi.stubGlobal('fetch', async (path: string) => {
  calls.push(path)
  if (offline) throw new TypeError('offline')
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
  })
})
