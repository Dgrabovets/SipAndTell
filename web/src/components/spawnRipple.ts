import type { PointerEvent } from 'react'

const LIFETIME_MS = 3600
const SHEET_DELAY_MS = 380

/** Horizontal position of the card tap: the wave enters the sheet from this point. */
let pressX: number | null = null

function ring(host: HTMLElement, x: number, y: number, reach: number, delay: number, second: boolean) {
  const el = document.createElement('span')
  el.className = second ? 'ripple second' : 'ripple'
  el.style.setProperty('--x', `${x}px`)
  el.style.setProperty('--y', `${y}px`)
  el.style.setProperty('--to', String(reach))
  el.style.animationDelay = `${delay + (second ? 450 : 0)}ms`
  host.append(el)
  // Removed by timer: animationend never fires when animations are disabled.
  setTimeout(() => el.remove(), LIFETIME_MS + delay)
}

/** Card ripple: two rings from the touch point, clipped by the card edges. */
export function spawnRipple(e: PointerEvent<HTMLElement>) {
  const box = e.currentTarget.getBoundingClientRect()
  pressX = e.clientX
  ring(e.currentTarget, e.clientX - box.left, e.clientY - box.top, 6, 0, false)
  ring(e.currentTarget, e.clientX - box.left, e.clientY - box.top, 6, 0, true)
}

/** Continues the ripple in the sheet: the wave appears at the top or bottom edge at the same horizontal point, as if it flowed over. */
export function flowRippleInto(sheet: HTMLElement, from: 'top' | 'bottom' = 'top') {
  if (pressX === null) return
  const box = sheet.getBoundingClientRect()
  const x = pressX - box.left
  const y = from === 'top' ? 0 : box.height
  ring(sheet, x, y, 9, SHEET_DELAY_MS, false)
  ring(sheet, x, y, 9, SHEET_DELAY_MS, true)
  pressX = null
}
