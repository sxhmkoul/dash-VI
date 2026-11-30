import { DAY, HOUR, type MealEvent, type MealQuality, type Millis, type SleepEvent } from './types'

/** How long a meal keeps you going before you're hungry again. */
export const MEAL_HOURS: Record<MealQuality, number> = { clean: 5, okay: 4.5, junk: 3 }
export const STARVING_AFTER_HUNGRY_HOURS = 4

export type HungerStatus = 'fed' | 'hungry' | 'starving' | 'unknown'
export type RestStatus = 'rested' | 'ok' | 'tired' | 'unknown'

export interface Hunger {
  status: HungerStatus
  /** 1 right after eating, 0 when hungry. */
  fuel: number
  lastMeal?: MealEvent
  hungryAt?: Millis
}

/** An overnight fast isn't starvation: waking up restarts the clock with this much in the tank. */
export const WAKE_HOURS = 3

export function hungerAt(lastMeal: MealEvent | undefined, at: Millis, lastWake?: Millis): Hunger {
  const wokeSinceMeal = lastWake !== undefined && lastWake <= at && (!lastMeal || lastWake > lastMeal.at)
  if (!lastMeal && !wokeSinceMeal) return { status: 'unknown', fuel: 0 }
  const start = wokeSinceMeal ? lastWake! : lastMeal!.at
  const duration = (wokeSinceMeal ? WAKE_HOURS : MEAL_HOURS[lastMeal!.quality]) * HOUR
  const hungryAt = start + duration
  const elapsed = at - start
  const fuel = Math.max(0, Math.min(1, 1 - elapsed / duration))
  let status: HungerStatus = 'fed'
  if (at >= hungryAt + STARVING_AFTER_HUNGRY_HOURS * HOUR) status = 'starving'
  else if (at >= hungryAt) status = 'hungry'
  return { status, fuel, lastMeal, hungryAt }
}

export function restAt(lastSleep: SleepEvent | undefined, at: Millis): RestStatus {
  if (!lastSleep) return 'unknown'
  const awake = (at - lastSleep.at) / HOUR
  if (awake > 30) return 'unknown'
  if (awake > 18 || lastSleep.hours < 6) return 'tired'
  if (lastSleep.hours >= 7.5) return 'rested'
  return 'ok'
}

export function lastBefore<T extends { at: Millis }>(items: T[], at: Millis): T | undefined {
  let found: T | undefined
  for (const it of items) if (it.at <= at && (!found || it.at > found.at)) found = it
  return found
}

export interface FuelDay {
  meals: MealEvent[]
  protein: number
  junk: number
}

export function startOfDay(at: Millis): Millis {
  const d = new Date(at)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function fuelDay(meals: MealEvent[], now: Millis): FuelDay {
  const from = startOfDay(now)
  const today = meals.filter((m) => m.at >= from && m.at < from + DAY).sort((a, b) => a.at - b.at)
  return {
    meals: today,
    protein: today.filter((m) => m.protein).length,
    junk: today.filter((m) => m.quality === 'junk').length,
  }
}
