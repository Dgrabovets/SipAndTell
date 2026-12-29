import { webApp } from './telegram'

const SOUND_KEY = 'sipandtell.sound'

/** Telegram haptics: a step of a slider or a strength button, a saved session, a confirmed delete. Does nothing outside Telegram. */
export const haptics = {
  tick() {
    try {
      webApp.HapticFeedback.selectionChanged()
    } catch {
      /* there is no haptics outside Telegram */
    }
  },
  success() {
    try {
      webApp.HapticFeedback.notificationOccurred('success')
    } catch {
      /* there is no haptics outside Telegram */
    }
  },
  warning() {
    try {
      webApp.HapticFeedback.notificationOccurred('warning')
    } catch {
      /* there is no haptics outside Telegram */
    }
  },
}

/** Sound is on unless it was switched off. The choice is kept in the browser. */
export function soundOn(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off'
  } catch {
    return true
  }
}

export function setSound(on: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off')
  } catch {
    /* without storage the choice lasts until a reload */
  }
}

let audio: AudioContext | undefined

/** A soft double chime on saving: two quiet notes synthesised on the spot, no files. */
export function chime() {
  if (!soundOn()) return
  try {
    audio ??= new AudioContext()
    const now = audio.currentTime
    for (const [i, hz] of [660, 880].entries()) {
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      osc.type = 'sine'
      osc.frequency.value = hz
      gain.gain.setValueAtTime(0.0001, now + i * 0.12)
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.12 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 0.5)
      osc.connect(gain).connect(audio.destination)
      osc.start(now + i * 0.12)
      osc.stop(now + i * 0.12 + 0.55)
    }
  } catch {
    /* sound is unavailable */
  }
}
