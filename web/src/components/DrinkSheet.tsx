import { useEffect, useState, type CSSProperties } from 'react'
import { drinkStore, useDrinkRequest } from '../data/drinkStore'
import { DrinkForm } from './DrinkForm'
import { GlassSheet } from './GlassSheet'

/** How long the steam lives: longer than its longest animation, then the layer is removed. */
const STEAM_MS = 6500

/** Steam puffs: position across the card, size and delay, so the whole bottom breathes unevenly. */
const PUFFS = Array.from({ length: 11 }, (_, i) => ({
  left: 4 + i * 9.2,
  size: 90 + ((i * 37) % 50),
  delay: (i * 230) % 1500,
  /** At the end the puffs drift away from the middle: left ones left, right ones right. */
  drift: Math.round((4 + i * 9.2 - 50) * 1.4),
}))

/** Steam is a separate layer on top: it plays once on opening and does not depend on the sheet.
 *  Closing the card or tapping elsewhere lets it finish instead of sliding away with the card. */
function Steam({ trigger }: { trigger: boolean }) {
  const [burst, setBurst] = useState(0)
  const [was, setWas] = useState(trigger)

  // A new burst on every opening: the state changes during render, without an extra effect pass.
  if (trigger !== was) {
    setWas(trigger)
    if (trigger) setBurst((b) => b + 1)
  }

  useEffect(() => {
    if (burst === 0) return
    const timer = setTimeout(() => setBurst(0), STEAM_MS)
    return () => clearTimeout(timer)
  }, [burst])

  if (burst === 0) return null
  return (
    <div className="steam-layer" key={burst} aria-hidden>
      {PUFFS.map((p, i) => (
        <span key={i} style={{ left: `${p.left}%`, width: p.size, height: p.size, animationDelay: `${p.delay}ms`, '--dx': `${p.drift}px` } as CSSProperties} />
      ))}
    </div>
  )
}

/** The "I drank" sheet: a form filled from a photo, video or story. Steam plays on a separate layer. */
export function DrinkSheet() {
  const request = useDrinkRequest()

  return (
    <>
      <Steam trigger={request.open} />
      <GlassSheet open={request.open} label="Выпил" onClose={drinkStore.close}>
        <DrinkForm key={request.id} seed={request.seed} target={request.edit} draft={request.draft} onDone={drinkStore.close} />
      </GlassSheet>
    </>
  )
}
