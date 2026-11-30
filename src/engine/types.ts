/** All times are epoch milliseconds. */
export type Millis = number

export const HOUR = 3_600_000
export const DAY = 24 * HOUR

export type LoveCategory = 'small' | 'talk' | 'date' | 'appreciate' | 'together' | 'slip'

export type Source = 'manual' | 'health'

export interface LoveEvent {
  id: string
  kind: 'love'
  at: Millis
  label: string
  category: LoveCategory
  points: number
  /** Set when the event was created by ticking a mission task. */
  missionTaskId?: string
}

export type TrainableStat = 'strength' | 'cardio' | 'focus'

export interface WorkoutEvent {
  id: string
  kind: 'workout'
  at: Millis
  stat: TrainableStat
  minutes: number
  source: Source
}

export type MealKind = 'breakfast' | 'lunch' | 'dinner' | 'snack'
export type MealQuality = 'clean' | 'okay' | 'junk'

export interface MealEvent {
  id: string
  kind: 'meal'
  at: Millis
  meal: MealKind
  quality: MealQuality
  protein: boolean
  label?: string
}

export interface SleepEvent {
  id: string
  kind: 'sleep'
  /** Wake-up time. */
  at: Millis
  hours: number
  source: Source
}

export type AppEvent = LoveEvent | WorkoutEvent | MealEvent | SleepEvent

export interface MissionTask {
  id: string
  label: string
  points: number
  /** Forgetting a critical task costs points when the mission's deadline passes. */
  critical: boolean
  cost?: number
  doneAt?: Millis
}

export interface Mission {
  id: string
  title: string
  createdAt: Millis
  deadline: Millis
  /** Awarded at the deadline when every task is done. */
  bonus: number
  tasks: MissionTask[]
}
