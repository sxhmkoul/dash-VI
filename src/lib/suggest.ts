import { LOVE_ACTIONS, type LoveAction } from '@/engine/catalog'
import { DAY, HOUR } from '@/engine/types'
import type { Game } from '@/state/game'
import { relative, span } from './format'

export type Suggestion =
  | { kind: 'mission'; key: string; label: string; points: number; detail: string; missionId: string; taskId: string; critical: boolean }
  | { kind: 'action'; key: string; label: string; points: number; detail: string; action: LoveAction }

/** What would move the needle most right now, given which windows are closest to closing. */
export function suggestions(game: Game, limit = 4): Suggestion[] {
  const { now, missions, love, loveEvents } = game
  const out: Suggestion[] = []

  const openTasks = missions
    .filter((m) => m.deadline > now)
    .flatMap((m) => m.tasks.filter((t) => !t.doneAt).map((t) => ({ m, t })))
    .sort((a, b) => Number(b.t.critical) - Number(a.t.critical) || a.m.deadline - b.m.deadline)
  for (const { m, t } of openTasks.slice(0, 2)) {
    out.push({
      kind: 'mission',
      key: t.id,
      label: t.label,
      points: t.points,
      detail: `${m.title}, ${relative(m.deadline, now)}${t.critical ? '. Don’t forget this one.' : ''}`,
      missionId: m.id,
      taskId: t.id,
      critical: t.critical,
    })
  }

  const recent = new Set(loveEvents.filter((e) => e.at > now - 3 * DAY).map((e) => e.label))
  const windows = [...love.windows].sort((a, b) => (a.deadline - now) / (a.hours * HOUR) - (b.deadline - now) / (b.hours * HOUR))
  const dayIndex = Math.floor(now / DAY)
  for (const w of windows) {
    const pool = LOVE_ACTIONS.filter((a) => w.categories.includes(a.category) && !recent.has(a.label))
    if (!pool.length) continue
    const action = pool[dayIndex % pool.length]
    out.push({
      kind: 'action',
      key: action.id,
      label: action.label,
      points: action.points,
      detail: `${w.label} window closes in ${span(w.deadline - now)}`,
      action,
    })
    if (out.length >= limit) break
  }
  return out.slice(0, limit)
}
