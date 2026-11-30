import { DAY, HOUR, type LoveCategory, type LoveEvent, type Millis, type Mission } from './types'

export type TierKey = 'empty' | 'cold' | 'love' | 'hot'

export interface Tier {
  key: TierKey
  name: string
  min: number
  /** Short line describing what the tier means in real life. */
  meaning: string
}

export const TIERS: Tier[] = [
  { key: 'empty', name: 'Running on Empty', min: 0, meaning: 'You’ve been absent. Repair mode.' },
  { key: 'cold', name: 'Not So Hot', min: 25, meaning: 'Coasting. Small things are slipping.' },
  { key: 'love', name: 'Crazy in Love', min: 50, meaning: 'You’re showing up, consistently.' },
  { key: 'hot', name: 'Hot Together', min: 80, meaning: 'Above and beyond, and keeping it there.' },
]

export function tierFor(score: number): Tier {
  let found = TIERS[0]
  for (const t of TIERS) if (score >= t.min) found = t
  return found
}

export interface LoveWindowRule {
  key: 'checkin' | 'date' | 'surprise'
  label: string
  hours: number
  penalty: number
  categories: LoveCategory[]
}

export const LOVE_RULES = {
  start: 55,
  graceHours: 24,
  /** Drain in points per day, by hours since the last positive moment. Neglect compounds. */
  decayBands: [
    { from: 24, to: 72, perDay: 3 },
    { from: 72, to: 168, perDay: 6 },
    { from: 168, to: Number.POSITIVE_INFINITY, perDay: 12 },
  ],
  windows: [
    { key: 'checkin', label: 'Check-in', hours: 24, penalty: 3, categories: ['small', 'talk'] },
    { key: 'date', label: 'Date', hours: 24 * 7, penalty: 10, categories: ['date'] },
    { key: 'surprise', label: 'Something she’ll appreciate', hours: 24 * 21, penalty: 8, categories: ['appreciate'] },
  ] satisfies LoveWindowRule[] as LoveWindowRule[],
  /** A forgotten critical mission task costs this multiple of its points (at least `criticalMin`). */
  criticalMultiplier: 2,
  criticalMin: 6,
  /** Repeating the same moment within this many hours earns `repeatFactor` of its points. No farming. */
  repeatHours: 24,
  repeatFactor: 0.5,
  /** Above this score, gains are scaled by `topFactor`. Staying at the top takes sustained effort. */
  topFrom: 80,
  topFactor: 0.5,
}

export type LedgerKind = 'event' | 'decay' | 'window' | 'mission'

export interface LedgerEntry {
  at: Millis
  /** What actually changed the score (after caps and diminishing returns). */
  delta: number
  /** What the moment is worth on paper, for logged events. */
  nominal?: number
  kind: LedgerKind
  label: string
  note?: string
}

/** Applies anti-farming and top-tier diminishing returns to a positive gain. */
export function effectiveGain(points: number, score: number, repeated: boolean): { gain: number; note?: string } {
  if (points <= 0) return { gain: points }
  let gain = points
  const notes: string[] = []
  if (repeated) {
    gain *= LOVE_RULES.repeatFactor
    notes.push('repeat, half points')
  }
  if (score >= LOVE_RULES.topFrom) {
    gain *= LOVE_RULES.topFactor
    notes.push('harder at the top')
  }
  return { gain, note: notes.length ? notes.join(', ') : undefined }
}

export interface LoveWindowState extends LoveWindowRule {
  openedAt: Millis
  deadline: Millis
}

export interface LoveState {
  score: number
  tier: Tier
  ledger: LedgerEntry[]
  windows: LoveWindowState[]
  lastPositiveAt: Millis
  /** Current drain in points per day (0 while inside the grace period). */
  decayPerDay: number
  /** Hours until the drain starts, 0 if it already has. */
  hoursUntilDecay: number
  samples: { at: Millis; score: number }[]
}

const clamp = (n: number) => Math.min(100, Math.max(0, n))

/** Points drained while hours-since-last-positive moves from a to b. */
export function decayBetween(aHours: number, bHours: number): number {
  let total = 0
  for (const band of LOVE_RULES.decayBands) {
    const lo = Math.max(aHours, band.from)
    const hi = Math.min(bHours, band.to)
    if (hi > lo) total += ((hi - lo) * band.perDay) / 24
  }
  return total
}

export function decayRateAt(hours: number): number {
  for (const band of LOVE_RULES.decayBands) if (hours >= band.from && hours < band.to) return band.perDay
  return 0
}

type Stop =
  | { at: Millis; type: 'event'; event: LoveEvent }
  | { at: Millis; type: 'mission'; delta: number; label: string }
  | { at: Millis; type: 'sample' }

export function missionOutcomes(missions: Mission[], now: Millis): { at: Millis; delta: number; label: string }[] {
  const out: { at: Millis; delta: number; label: string }[] = []
  for (const m of missions) {
    if (m.deadline > now) continue
    const doneOnTime = (t: Mission['tasks'][number]) => t.doneAt !== undefined && t.doneAt <= m.deadline
    for (const t of m.tasks) {
      if (t.critical && !doneOnTime(t)) {
        const penalty = Math.max(LOVE_RULES.criticalMin, t.points * LOVE_RULES.criticalMultiplier)
        out.push({ at: m.deadline, delta: -penalty, label: `Forgot: ${t.label}` })
      }
    }
    if (m.tasks.length > 0 && m.tasks.every(doneOnTime)) {
      out.push({ at: m.deadline, delta: m.bonus, label: `${m.title}: every task done` })
    }
  }
  return out
}

/**
 * Replays the whole history deterministically. The score is never stored, only derived,
 * so editing or deleting a logged moment rewrites the past correctly.
 */
export function computeLove(
  events: LoveEvent[],
  missions: Mission[],
  startedAt: Millis,
  now: Millis,
  sampleTimes: Millis[] = [],
): LoveState {
  const sorted = events.filter((e) => e.at <= now).sort((a, b) => a.at - b.at)
  const origin = Math.min(startedAt, sorted[0]?.at ?? startedAt, now)

  const stops: Stop[] = [
    ...sorted.map((event) => ({ at: event.at, type: 'event' as const, event })),
    ...missionOutcomes(missions, now).map((o) => ({ ...o, type: 'mission' as const })),
    ...sampleTimes.filter((t) => t >= origin && t <= now).map((at) => ({ at, type: 'sample' as const })),
  ]
  const order = { event: 0, mission: 1, sample: 2 }
  stops.sort((a, b) => a.at - b.at || order[a.type] - order[b.type])

  let score = LOVE_RULES.start
  let t = origin
  let lastPositive = origin
  const ledger: LedgerEntry[] = []
  const samples: LoveState['samples'] = []
  const windows: LoveWindowState[] = LOVE_RULES.windows.map((w) => ({
    ...w,
    openedAt: origin,
    deadline: origin + w.hours * HOUR,
  }))

  const pushDecay = (at: Millis, amount: number) => {
    if (amount <= 0) return
    const last = ledger[ledger.length - 1]
    const day = Math.floor(at / DAY)
    if (last && last.kind === 'decay' && Math.floor(last.at / DAY) === day) {
      last.delta -= amount
      last.at = at
    } else {
      ledger.push({ at, delta: -amount, kind: 'decay', label: 'Neglect drain' })
    }
  }

  const advance = (to: Millis) => {
    if (to <= t) return
    const a = (t - lastPositive) / HOUR
    const b = (to - lastPositive) / HOUR
    const before = score
    score = clamp(score - decayBetween(a, b))
    pushDecay(to, before - score)
    t = to
  }

  const apply = (at: Millis, delta: number, kind: LedgerKind, label: string, extra?: Pick<LedgerEntry, 'nominal' | 'note'>) => {
    const before = score
    score = clamp(score + delta)
    ledger.push({ at, delta: score - before, kind, label, ...extra })
  }
  const lastByLabel = new Map<string, Millis>()

  let i = 0
  for (;;) {
    const nextStop = stops[i]?.at ?? Number.POSITIVE_INFINITY
    const nextWindow = Math.min(...windows.map((w) => w.deadline))
    const target = Math.min(nextStop, nextWindow, now)
    advance(target)

    if (nextStop <= target && nextStop <= nextWindow) {
      const stop = stops[i++]
      if (stop.type === 'event') {
        const e = stop.event
        const prev = lastByLabel.get(e.label)
        const repeated = prev !== undefined && e.at - prev < LOVE_RULES.repeatHours * HOUR
        const { gain, note } = effectiveGain(e.points, score, repeated)
        apply(e.at, gain, 'event', e.label, { nominal: e.points, note: score + gain > 100 ? 'at the cap' : note })
        if (e.points > 0) {
          lastByLabel.set(e.label, e.at)
          lastPositive = e.at
          for (const w of windows) {
            if (w.categories.includes(e.category)) {
              w.openedAt = e.at
              w.deadline = e.at + w.hours * HOUR
            }
          }
        }
      } else if (stop.type === 'mission') {
        apply(stop.at, stop.delta, 'mission', stop.label)
      } else {
        samples.push({ at: stop.at, score })
      }
      continue
    }

    if (nextWindow <= target) {
      for (const w of windows) {
        if (w.deadline === nextWindow) {
          apply(w.deadline, -w.penalty, 'window', `Missed the ${w.label.toLowerCase()} window`)
          w.openedAt = w.deadline
          w.deadline = w.deadline + w.hours * HOUR
        }
      }
      continue
    }

    break
  }

  const sinceHours = (now - lastPositive) / HOUR
  return {
    score,
    tier: tierFor(score),
    ledger,
    windows,
    lastPositiveAt: lastPositive,
    decayPerDay: decayRateAt(sinceHours),
    hoursUntilDecay: Math.max(0, LOVE_RULES.graceHours - sinceHours),
    samples,
  }
}
