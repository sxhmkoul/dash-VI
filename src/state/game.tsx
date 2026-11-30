import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { computeBody, type BodyState } from '@/engine/body'
import { fuelDay, hungerAt, lastBefore, startOfDay, type FuelDay, type Hunger } from '@/engine/fuel'
import { computeLove, type LoveState } from '@/engine/love'
import { DAY, type LoveEvent, type MealEvent, type Mission, type SleepEvent, type WorkoutEvent } from '@/engine/types'
import { upcoming, type Upcoming } from '@/engine/upcoming'
import { planReminders, syncReminders } from '@/platform/notify'
import { useStore, type Settings } from './store'

export interface Game {
  now: number
  love: LoveState
  body: BodyState
  hunger: Hunger
  today: FuelDay
  next: Upcoming[]
  missions: Mission[]
  settings: Settings
  loveEvents: LoveEvent[]
  workouts: WorkoutEvent[]
  meals: MealEvent[]
  sleeps: SleepEvent[]
}

const GameContext = createContext<Game | null>(null)

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now())
  const refresh = () => setNow(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    const onVisible = () => document.visibilityState === 'visible' && setNow(Date.now())
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [intervalMs])
  return [now, refresh] as const
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [now, refresh] = useNow(30_000)
  const events = useStore((s) => s.events)
  const missions = useStore((s) => s.missions)
  const startedAt = useStore((s) => s.startedAt)
  const settings = useStore((s) => s.settings)
  // Any log should be reflected instantly, not on the next tick.
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(refresh, [events, missions])

  const game = useMemo<Game>(() => {
    const loveEvents = events.filter((e): e is LoveEvent => e.kind === 'love')
    const workouts = events.filter((e): e is WorkoutEvent => e.kind === 'workout')
    const meals = events.filter((e): e is MealEvent => e.kind === 'meal')
    const sleeps = events.filter((e): e is SleepEvent => e.kind === 'sleep')
    const todayStart = startOfDay(now)
    const sampleTimes = Array.from({ length: 14 }, (_, i) => todayStart - (13 - i) * DAY - 1)
    sampleTimes.push(now)
    const love = computeLove(loveEvents, missions, startedAt, now, sampleTimes)
    const body = computeBody(workouts, meals, sleeps, startedAt, now)
    const hunger = hungerAt(lastBefore(meals, now), now, lastBefore(sleeps, now)?.at)
    return {
      now,
      love,
      body,
      hunger,
      today: fuelDay(meals, now),
      next: upcoming(love, body, hunger, missions, settings.partner, now),
      missions,
      settings,
      loveEvents,
      workouts,
      meals,
      sleeps,
    }
  }, [events, missions, startedAt, settings, now])

  useEffect(() => {
    void syncReminders(planReminders(game.next, settings.partner, game.now)).catch(() => {})
  }, [game.next, game.now, settings.partner])

  return <GameContext.Provider value={game}>{children}</GameContext.Provider>
}

export function useGame(): Game {
  const g = useContext(GameContext)
  if (!g) throw new Error('useGame must be used inside GameProvider')
  return g
}
