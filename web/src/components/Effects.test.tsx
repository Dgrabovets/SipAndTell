import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { CUPS } from '../data/cups'
import { EffectTab } from './Effects'

vi.mock('../data/store', () => ({ useCups: () => [CUPS[0]] }))

describe('EffectTab', () => {
  it('opens for the only session, with nothing to compare it to', () => {
    const html = renderToString(createElement(EffectTab, { cup: CUPS[0] }))

    expect(html).toContain('Ты и друзья')
    expect(html).not.toContain('С другим чаем')
  })
})
