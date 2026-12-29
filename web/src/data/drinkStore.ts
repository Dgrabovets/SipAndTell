import { useSyncExternalStore } from 'react'
import type { DraftDto } from './api'
import type { Cup, TeaType } from './cups'

/** What the "I drank" sheet is asked to open: an empty form, a chosen tea or an edit. */
export interface DrinkRequest {
  open: boolean
  /** Request number: a new request recreates the form even while the old one is still leaving. */
  id: number
  /** The type is absent for a tea that was only searched for. */
  seed?: { name: string; type?: TeaType }
  edit?: Cup
  /** A draft the bot made, removed after saving. */
  draft?: DraftDto
}

let seq = 0
let state: DrinkRequest = { open: false, id: 0 }
const listeners = new Set<() => void>()

function set(next: DrinkRequest) {
  state = next
  listeners.forEach((l) => l())
}

export const drinkStore = {
  open: (seed?: DrinkRequest['seed']) => set({ open: true, id: ++seq, seed }),
  edit: (cup: Cup) => set({ open: true, id: ++seq, edit: cup }),
  fromDraft: (draft: DraftDto) => set({ open: true, id: ++seq, draft }),
  /** The same request with a new form. */
  restart: () => set({ ...state, id: ++seq }),
  close: () => set({ ...state, open: false }),
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useDrinkRequest = () => useSyncExternalStore(subscribe, () => state)
