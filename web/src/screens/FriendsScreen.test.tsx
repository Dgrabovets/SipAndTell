import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { expect, it, vi } from 'vitest'

const openShare = vi.fn()
vi.mock('../telegram', () => ({ webApp: { initData: 'signed' }, openShare }))
vi.mock('../data/store', () => ({ useAppState: () => ({ profile: { inviteCode: 'abc' } }) }))
vi.stubEnv('VITE_BOT_USERNAME', 'tea_bot')

it('offers an invite when the bot has a name', async () => {
  const { FriendsScreen } = await import('./FriendsScreen')
  const html = renderToString(createElement(FriendsScreen, { friends: [], onOpen: () => {} }))

  expect(html).toContain('Позвать друга')
  expect(html).toContain('Скопировать ссылку')
})
