import { describe, expect, it } from 'vitest'
import { computeBody } from './body'
import { hungerAt } from './fuel'
import { computeLove, decayBetween, LOVE_RULES, tierFor } from './love'
import { DAY, HOUR, type LoveEvent, type MealEvent, type Mission, type WorkoutEvent } from './types'

const T0 = Date.UTC(2026, 10, 1, 8)
const love = (at: number, points: number, category: LoveEvent['category'] = 'small'): LoveEvent => ({
  id: `${at}`, kind: 'love', at, label: 'x', category, points,
})

describe('tiers', () => {
  it('maps scores to the four tiers', () => {
    expect(tierFor(0).key).toBe('empty')
    expect(tierFor(24.9).key).toBe('empty')
    expect(tierFor(25).key).toBe('cold')
    expect(tierFor(50).key).toBe('love')
    expect(tierFor(80).key).toBe('hot')
  })
})

describe('love decay', () => {
  it('does nothing inside the 24h grace period', () => {
    expect(decayBetween(0, 24)).toBe(0)
  })
  it('compounds the longer you stay away', () => {
    expect(decayBetween(24, 72)).toBeCloseTo(6) // 2 days × 3
    expect(decayBetween(72, 168)).toBeCloseTo(24) // 4 days × 6
    expect(decayBetween(168, 192)).toBeCloseTo(12)
  })

  it('a quiet day costs the check-in penalty but no drain', () => {
    const s = computeLove([], [], T0, T0 + 23 * HOUR)
    expect(s.score).toBe(LOVE_RULES.start)
    const after = computeLove([], [], T0, T0 + 24 * HOUR + 1)
    expect(after.score).toBeCloseTo(LOVE_RULES.start - 3, 1)
  })

  it('daily small moments hold the line', () => {
    const events = Array.from({ length: 14 }, (_, d) => love(T0 + d * DAY + 20 * HOUR, 2))
    const s = computeLove(events, [], T0, T0 + 14 * DAY)
    // No drain and no missed check-ins; only the date and surprise windows can bite.
    expect(s.ledger.some((l) => l.label.includes('check-in'))).toBe(false)
    expect(s.ledger.some((l) => l.kind === 'decay')).toBe(false)
  })

  it('a positive moment resets matching windows only', () => {
    const s = computeLove([love(T0 + HOUR, 8, 'date')], [], T0, T0 + 2 * HOUR)
    const date = s.windows.find((w) => w.key === 'date')!
    const checkin = s.windows.find((w) => w.key === 'checkin')!
    expect(date.deadline).toBe(T0 + HOUR + 7 * DAY)
    expect(checkin.deadline).toBe(T0 + 24 * HOUR)
  })

  it('never goes below zero or above 100', () => {
    expect(computeLove([], [], T0, T0 + 120 * DAY).score).toBe(0)
    const spam = Array.from({ length: 30 }, (_, i) => love(T0 + i * HOUR, 10, 'date'))
    expect(computeLove(spam, [], T0, T0 + 31 * HOUR).score).toBe(100)
  })

  it('samples history at requested times', () => {
    const s = computeLove([], [], T0, T0 + 3 * DAY, [T0 + DAY, T0 + 2 * DAY])
    expect(s.samples).toHaveLength(2)
    expect(s.samples[0].score).toBeGreaterThan(s.samples[1].score)
  })
})

describe('missions', () => {
  const mission = (doneAll: boolean): Mission => ({
    id: 'm', title: 'Anniversary', createdAt: T0, deadline: T0 + 2 * HOUR, bonus: 15,
    tasks: [
      { id: 'a', label: 'Book the restaurant', points: 6, critical: true, doneAt: doneAll ? T0 + HOUR : undefined },
      { id: 'b', label: 'Card', points: 5, critical: false, doneAt: T0 + HOUR },
    ],
  })
  it('pays the bonus when everything is done by the deadline', () => {
    const s = computeLove([], [mission(true)], T0, T0 + 3 * HOUR)
    expect(s.score).toBe(LOVE_RULES.start + 15)
  })
  it('punishes a forgotten critical task at the deadline', () => {
    const s = computeLove([], [mission(false)], T0, T0 + 3 * HOUR)
    expect(s.score).toBe(LOVE_RULES.start - 12)
  })
  it('does nothing before the deadline', () => {
    const s = computeLove([], [mission(false)], T0, T0 + HOUR)
    expect(s.score).toBe(LOVE_RULES.start)
  })
})

describe('body', () => {
  const workout = (at: number, stat: WorkoutEvent['stat'], minutes = 40): WorkoutEvent => ({ id: `${at}${stat}`, kind: 'workout', at, stat, minutes, source: 'manual' })
  const meal = (at: number, protein = false, quality: MealEvent['quality'] = 'clean'): MealEvent => ({ id: `${at}`, kind: 'meal', at, meal: 'lunch', quality, protein })

  it('fed workouts earn full xp', () => {
    const b = computeBody([workout(T0 + HOUR, 'strength')], [meal(T0)], [], T0, T0 + 2 * HOUR)
    expect(b.strength.xp).toBe(40)
    expect(b.strength.window!.phase).toBe('resting')
  })
  it('hungry workouts earn half', () => {
    const b = computeBody([workout(T0 + 8 * HOUR, 'strength')], [meal(T0)], [], T0, T0 + 9 * HOUR)
    expect(b.strength.xp).toBe(20)
  })
  it('missing the window regresses the stat', () => {
    const b = computeBody([workout(T0 + HOUR, 'strength')], [meal(T0)], [], T0, T0 + HOUR + 73 * HOUR)
    expect(b.strength.misses).toBe(1)
    expect(b.strength.xp).toBe(0)
  })
  it('protein after a workout opens the next window sooner', () => {
    const at = T0 + HOUR
    const b = computeBody([workout(at, 'strength')], [meal(T0), meal(at + HOUR, true)], [], T0, at + 2 * HOUR)
    expect(b.strength.window!.opensAt).toBe(at + 18 * HOUR)
  })
  it('focus never decays', () => {
    const b = computeBody([workout(T0, 'focus', 60)], [], [], T0, T0 + 60 * DAY)
    expect(b.focus.xp).toBe(24)
  })
})

describe('hunger', () => {
  it('junk food runs out faster', () => {
    const junk: MealEvent = { id: 'j', kind: 'meal', at: T0, meal: 'lunch', quality: 'junk', protein: false }
    expect(hungerAt(junk, T0 + 3 * HOUR).status).toBe('hungry')
    expect(hungerAt({ ...junk, quality: 'clean' }, T0 + 3 * HOUR).status).toBe('fed')
  })
})

describe('diminishing returns', () => {
  it('halves a repeat within 24h', () => {
    const s = computeLove([love(T0 + HOUR, 4, 'talk'), love(T0 + 2 * HOUR, 4, 'talk')], [], T0, T0 + 3 * HOUR)
    expect(s.score).toBe(LOVE_RULES.start + 6)
    expect(s.ledger.at(-1)?.note).toBe('repeat, half points')
  })
  it('halves gains above 80', () => {
    const ev = [love(T0 + HOUR, 25, 'date'), { ...love(T0 + 2 * HOUR, 10, 'appreciate'), label: 'y' }]
    const s = computeLove(ev, [], T0, T0 + 3 * HOUR)
    expect(s.score).toBe(85)
  })
})

describe('waking up', () => {
  it('an overnight fast does not count as starving', () => {
    const dinner: MealEvent = { id: 'd', kind: 'meal', at: T0, meal: 'dinner', quality: 'clean', protein: true }
    const wake = T0 + 11 * HOUR
    expect(hungerAt(dinner, wake + HOUR).status).toBe('starving')
    expect(hungerAt(dinner, wake + HOUR, wake).status).toBe('fed')
    expect(hungerAt(dinner, wake + 4 * HOUR, wake).status).toBe('hungry')
  })
})
