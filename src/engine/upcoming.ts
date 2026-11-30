import type { BodyState } from './body'
import { STAT_META } from './body'
import type { Hunger } from './fuel'
import type { LoveState } from './love'
import { HOUR, type Millis, type Mission } from './types'

export type Domain = 'heart' | 'body' | 'fuel' | 'mission'

export interface Upcoming {
  key: string
  domain: Domain
  at: Millis
  /** Already happening (you're hungry, a window is open and closing). */
  live: boolean
  title: string
  stakes?: string
  /** Lead time for the reminder notification. */
  remindBefore: number
}

export function upcoming(
  love: LoveState,
  body: BodyState,
  hunger: Hunger,
  missions: Mission[],
  partner: string,
  now: Millis,
): Upcoming[] {
  const out: Upcoming[] = []

  for (const w of love.windows) {
    const title =
      w.key === 'checkin' ? `Check in with ${partner}` : w.key === 'date' ? `Take ${partner} on a date` : `Do something ${partner} will appreciate`
    out.push({ key: `love:${w.key}`, domain: 'heart', at: w.deadline, live: true, title, stakes: `−${w.penalty}`, remindBefore: w.key === 'checkin' ? 4 * HOUR : 24 * HOUR })
  }

  for (const s of ['strength', 'cardio'] as const) {
    const st = body[s]
    const w = st.window!
    if (w.phase === 'open') {
      out.push({ key: `body:${s}`, domain: 'body', at: w.closesAt, live: true, title: `${STAT_META[s].label} window closes`, stakes: `−${s === 'strength' ? 60 : 40} xp`, remindBefore: 6 * HOUR })
    } else {
      out.push({ key: `body:${s}`, domain: 'body', at: w.opensAt, live: false, title: `${STAT_META[s].label} window opens`, remindBefore: 0 })
    }
  }

  if (hunger.status === 'fed' && hunger.hungryAt) {
    out.push({ key: 'fuel:hungry', domain: 'fuel', at: hunger.hungryAt, live: false, title: 'You’ll be hungry', remindBefore: 0 })
  } else if (hunger.status === 'hungry' || hunger.status === 'starving') {
    out.push({ key: 'fuel:hungry', domain: 'fuel', at: now, live: true, title: hunger.status === 'starving' ? 'You’re starving' : 'You’re hungry', stakes: 'half gains', remindBefore: 0 })
  } else {
    out.push({ key: 'fuel:hungry', domain: 'fuel', at: now, live: true, title: 'Log your first meal', remindBefore: 0 })
  }

  for (const m of missions) {
    if (m.deadline <= now) continue
    const left = m.tasks.filter((t) => !t.doneAt).length
    if (left === 0) continue
    out.push({ key: `mission:${m.id}`, domain: 'mission', at: m.deadline, live: true, title: m.title, stakes: `${left} left`, remindBefore: 24 * HOUR })
  }

  return out.sort((a, b) => a.at - b.at)
}
