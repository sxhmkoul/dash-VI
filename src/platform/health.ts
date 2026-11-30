import type { SleepEvent, WorkoutEvent } from '@/engine/types'

/**
 * Automatic signals from Apple Health. Manual logging always works; this only adds to it.
 *
 * Not wired yet. On iOS this will be backed by a HealthKit Capacitor plugin (to be chosen at
 * planning time) reading workouts (→ strength / cardio, by activity type), sleep analysis
 * (→ sleep events) and mindful minutes (→ focus). Imported events carry `source: 'health'`
 * so they can be de-duplicated and shown differently from manual logs.
 */
export interface HealthImport {
  workouts: Omit<WorkoutEvent, 'id'>[]
  sleeps: Omit<SleepEvent, 'id'>[]
}

/** Becomes true once the HealthKit plugin is installed and permission is granted. */
export function healthAvailable(): boolean {
  return false
}

export async function importFromHealth(): Promise<HealthImport> {
  return { workouts: [], sleeps: [] }
}
