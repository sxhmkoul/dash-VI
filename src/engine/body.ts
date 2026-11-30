import { hungerAt, restAt, type HungerStatus, type RestStatus } from './fuel'
import { HOUR, type MealEvent, type Millis, type SleepEvent, type TrainableStat, type WorkoutEvent } from './types'

interface WindowedRule {
  restHours: number
  windowHours: number
  /** Protein within `proteinWithinHours` of a workout shortens the rest by this much. */
  proteinCutHours: number
  /** XP lost every time the window closes without a workout. */
  missXp: number
}

export const BODY_RULES = {
  xpPerLevel: 100,
  maxLevel: 10,
  proteinWithinHours: 3,
  strength: { restHours: 24, windowHours: 48, proteinCutHours: 6, missXp: 60 } satisfies WindowedRule,
  cardio: { restHours: 12, windowHours: 36, proteinCutHours: 3, missXp: 40 } satisfies WindowedRule,
  multipliers: { hungry: 0.5, starving: 0.25, tired: 0.5, rested: 1.2, duringRest: 0.25 },
}

export const STAT_META: Record<TrainableStat, { label: string; drives: string; verb: string }> = {
  strength: { label: 'Strength', drives: 'Health', verb: 'Lift' },
  cardio: { label: 'Cardio', drives: 'Stamina', verb: 'Run, swim, cycle' },
  focus: { label: 'Focus', drives: 'Focus', verb: 'Read, meditate, deep work' },
}

export function baseXp(stat: TrainableStat, minutes: number): number {
  const m = Math.max(0, Math.min(minutes, stat === 'focus' ? 90 : 60))
  if (stat === 'strength') return Math.round(20 + m * 0.5)
  if (stat === 'cardio') return Math.round(15 + m * 0.5)
  return Math.round(m * 0.4)
}

export type WindowPhase = 'open' | 'resting'

export interface StatWindow {
  phase: WindowPhase
  opensAt: Millis
  closesAt: Millis
}

export interface StatState {
  stat: TrainableStat
  xp: number
  level: number
  /** 0..1 progress through the current level. */
  progress: number
  lastAt?: Millis
  window?: StatWindow
  misses: number
}

export interface BodyLedgerEntry {
  at: Millis
  stat: TrainableStat
  delta: number
  label: string
}

export interface BodyState {
  strength: StatState
  cardio: StatState
  focus: StatState
  hunger: HungerStatus
  rest: RestStatus
  ledger: BodyLedgerEntry[]
}

const maxXp = BODY_RULES.xpPerLevel * BODY_RULES.maxLevel - 1

function levelOf(xp: number) {
  const level = Math.min(BODY_RULES.maxLevel, Math.floor(xp / BODY_RULES.xpPerLevel) + 1)
  const progress = level === BODY_RULES.maxLevel && xp >= maxXp ? 1 : (xp % BODY_RULES.xpPerLevel) / BODY_RULES.xpPerLevel
  return { level, progress }
}

export function workoutMultiplier(hunger: HungerStatus, rest: RestStatus, duringRest: boolean) {
  const m = BODY_RULES.multipliers
  let mult = 1
  const reasons: string[] = []
  if (hunger === 'starving') { mult *= m.starving; reasons.push('starving') }
  else if (hunger === 'hungry') { mult *= m.hungry; reasons.push('hungry') }
  if (rest === 'tired') { mult *= m.tired; reasons.push('tired') }
  else if (rest === 'rested') { mult *= m.rested; reasons.push('well rested') }
  if (duringRest) { mult *= m.duringRest; reasons.push('still recovering') }
  return { mult, reasons }
}

type Stop =
  | { at: Millis; type: 'workout'; e: WorkoutEvent }
  | { at: Millis; type: 'meal'; e: MealEvent }
  | { at: Millis; type: 'sleep'; e: SleepEvent }

export function computeBody(
  workouts: WorkoutEvent[],
  meals: MealEvent[],
  sleeps: SleepEvent[],
  startedAt: Millis,
  now: Millis,
): BodyState {
  const stops: Stop[] = [
    ...workouts.map((e) => ({ at: e.at, type: 'workout' as const, e })),
    ...meals.map((e) => ({ at: e.at, type: 'meal' as const, e })),
    ...sleeps.map((e) => ({ at: e.at, type: 'sleep' as const, e })),
  ]
    .filter((s) => s.at <= now)
    .sort((a, b) => a.at - b.at)
  const origin = Math.min(startedAt, stops[0]?.at ?? startedAt, now)

  const mk = (stat: TrainableStat): StatState => ({ stat, xp: 0, level: 1, progress: 0, misses: 0 })
  const stats = { strength: mk('strength'), cardio: mk('cardio'), focus: mk('focus') }
  const windowed = ['strength', 'cardio'] as const
  for (const s of windowed) {
    stats[s].window = { phase: 'open', opensAt: origin, closesAt: origin + BODY_RULES[s].windowHours * HOUR }
  }
  const proteinUsed: Record<string, boolean> = {}
  const ledger: BodyLedgerEntry[] = []
  let lastMeal: MealEvent | undefined
  let lastSleep: SleepEvent | undefined

  const addXp = (s: StatState, at: Millis, delta: number, label: string) => {
    const before = s.xp
    s.xp = Math.max(0, Math.min(maxXp, s.xp + delta))
    if (s.xp !== before) ledger.push({ at, stat: s.stat, delta: s.xp - before, label })
  }

  let i = 0
  for (;;) {
    const nextStop = stops[i]?.at ?? Number.POSITIVE_INFINITY
    const nextClose = Math.min(...windowed.map((s) => stats[s].window!.closesAt))
    if (nextStop <= now && nextStop <= nextClose) {
      const stop = stops[i++]
      if (stop.type === 'meal') {
        lastMeal = stop.e
        if (stop.e.protein) {
          for (const s of windowed) {
            const st = stats[s]
            const w = st.window!
            const key = `${s}:${st.lastAt}`
            if (st.lastAt !== undefined && !proteinUsed[key] && w.phase === 'resting' &&
              stop.at - st.lastAt <= BODY_RULES.proteinWithinHours * HOUR) {
              proteinUsed[key] = true
              w.opensAt -= BODY_RULES[s].proteinCutHours * HOUR
              w.closesAt -= BODY_RULES[s].proteinCutHours * HOUR
            }
          }
        }
      } else if (stop.type === 'sleep') {
        lastSleep = stop.e
      } else {
        const e = stop.e
        const st = stats[e.stat]
        const duringRest = e.stat !== 'focus' && st.window!.opensAt > e.at
        const { mult, reasons } = workoutMultiplier(hungerAt(lastMeal, e.at, lastSleep?.at).status, restAt(lastSleep, e.at), duringRest)
        const gained = Math.round(baseXp(e.stat, e.minutes) * mult)
        const label = `${e.minutes} min ${STAT_META[e.stat].label.toLowerCase()}${reasons.length ? ` (${reasons.join(', ')})` : ''}`
        addXp(st, e.at, gained, label)
        st.lastAt = e.at
        if (e.stat !== 'focus') {
          const rule = BODY_RULES[e.stat]
          st.window = { phase: 'resting', opensAt: e.at + rule.restHours * HOUR, closesAt: e.at + (rule.restHours + rule.windowHours) * HOUR }
        }
      }
      continue
    }
    if (nextClose <= now) {
      for (const s of windowed) {
        const st = stats[s]
        const w = st.window!
        if (w.closesAt === nextClose) {
          st.misses += 1
          addXp(st, w.closesAt, -BODY_RULES[s].missXp, 'Missed the workout window')
          st.window = { phase: 'open', opensAt: w.closesAt, closesAt: w.closesAt + BODY_RULES[s].windowHours * HOUR }
        }
      }
      continue
    }
    break
  }

  for (const s of windowed) {
    const w = stats[s].window!
    w.phase = now < w.opensAt ? 'resting' : 'open'
  }
  for (const st of Object.values(stats)) Object.assign(st, levelOf(st.xp))

  return {
    ...stats,
    hunger: hungerAt(lastMeal, now, lastSleep?.at).status,
    rest: restAt(lastSleep, now),
    ledger,
  }
}
