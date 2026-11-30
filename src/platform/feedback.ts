import { Capacitor } from '@capacitor/core'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import type { Domain } from '@/engine/upcoming'

export interface Feedback {
  id: number
  domain: Domain
  delta: number
  label: string
}

type Listener = (f: Feedback) => void
const listeners = new Set<Listener>()
let seq = 0

export function onFeedback(fn: Listener): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function emitFeedback(f: Omit<Feedback, 'id'>) {
  const full = { ...f, id: ++seq }
  listeners.forEach((l) => l(full))
  if (f.domain === 'heart') {
    chime(f.delta >= 0)
    void buzz(f.delta >= 0 ? 'light' : 'heavy')
  } else {
    void buzz('light')
  }
}

let ctx: AudioContext | undefined

/** Two soft bell notes, rising for a gain, falling for a loss. Synthesised, so no audio assets ship. */
export function chime(up: boolean) {
  try {
    ctx ??= new AudioContext()
    const notes = up ? [1318.5, 1975.5] : [659.25, 493.88]
    const t0 = ctx.currentTime
    notes.forEach((freq, i) => {
      const osc = ctx!.createOscillator()
      const overtone = ctx!.createOscillator()
      const gain = ctx!.createGain()
      osc.type = 'sine'
      overtone.type = 'sine'
      osc.frequency.value = freq
      overtone.frequency.value = freq * 2.01
      const start = t0 + i * 0.11
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(0.12, start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9)
      osc.connect(gain)
      overtone.connect(gain)
      gain.connect(ctx!.destination)
      osc.start(start)
      overtone.start(start)
      osc.stop(start + 1)
      overtone.stop(start + 1)
    })
  } catch {
    // Audio is a nicety; never let it break logging.
  }
}

async function buzz(kind: 'light' | 'heavy') {
  try {
    if (Capacitor.isNativePlatform()) {
      if (kind === 'heavy') await Haptics.notification({ type: NotificationType.Warning })
      else await Haptics.impact({ style: ImpactStyle.Light })
    } else {
      navigator.vibrate?.(kind === 'heavy' ? [30, 40, 30] : 12)
    }
  } catch {
    // ignore
  }
}
