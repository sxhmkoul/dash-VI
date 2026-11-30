import { LOVE_ACTIONS, MISSION_TEMPLATES } from '@/engine/catalog'
import { DAY, HOUR, type AppEvent, type Mission } from '@/engine/types'

/**
 * Two weeks of plausible history so every screen has something to show.
 * Loaded only via `?demo=<tier>`; tiers: hot, love, cold, empty.
 */
export function demoData(now: number, mood: string) {
  const intensity = { hot: 1, love: 0.75, cold: 0.6, empty: 0.08 }[mood] ?? 0.7
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length)]
  const id = () => `demo-${Math.floor(rand() * 1e12)}`
  const day0 = new Date(now)
  day0.setHours(0, 0, 0, 0)
  const startedAt = day0.getTime() - 15 * DAY

  const events: AppEvent[] = []
  const quietTail = mood === 'empty' ? 6 : mood === 'cold' ? 2 : 0
  for (let d = 15; d >= 0; d--) {
    const base = day0.getTime() - d * DAY
    const quiet = d < quietTail
    if (!quiet && rand() < intensity + 0.15) {
      const small = LOVE_ACTIONS.filter((a) => a.category === 'small' || a.category === 'talk')
      events.push({ id: id(), kind: 'love', at: base + 19 * HOUR + rand() * 3 * HOUR, ...pickAction(pick(small)) })
    }
    if (!quiet && d % 4 === 1 && rand() < intensity) {
      events.push({ id: id(), kind: 'love', at: base + 20 * HOUR, ...pickAction(pick(LOVE_ACTIONS.filter((a) => a.category === 'date'))) })
    }
    if (!quiet && d % 6 === 2 && rand() < intensity) {
      events.push({ id: id(), kind: 'love', at: base + 18 * HOUR, ...pickAction(pick(LOVE_ACTIONS.filter((a) => a.category === 'appreciate'))) })
    }
    if (mood === 'cold' && d === 5) events.push({ id: id(), kind: 'love', at: base + 21 * HOUR, ...pickAction(LOVE_ACTIONS.find((a) => a.id === 'cancelled')!) })

    events.push({ id: id(), kind: 'sleep', at: base + 7 * HOUR, hours: 6 + Math.round(rand() * 4) / 2, source: 'manual' })
    for (const [meal, h] of [['breakfast', 8], ['lunch', 13], ['dinner', 20]] as const) {
      if (base + h * HOUR > now) continue
      events.push({ id: id(), kind: 'meal', at: base + h * HOUR, meal, quality: rand() < 0.2 ? 'junk' : rand() < 0.5 ? 'okay' : 'clean', protein: rand() < 0.5 })
    }
    if (d % 2 === 0 && rand() < intensity + 0.3) events.push({ id: id(), kind: 'workout', at: base + 7.5 * HOUR, stat: 'strength', minutes: 45, source: 'manual' })
    if (d % 2 === 1 && rand() < intensity + 0.3) events.push({ id: id(), kind: 'workout', at: base + 18 * HOUR, stat: 'cardio', minutes: 30, source: 'manual' })
    if (rand() < 0.6) events.push({ id: id(), kind: 'workout', at: base + 22 * HOUR, stat: 'focus', minutes: 25, source: 'manual' })
  }

  const t = MISSION_TEMPLATES.find((m) => m.id === 'anniversary')!
  const missions: Mission[] = [
    {
      id: 'demo-anniversary',
      title: 'Anniversary',
      createdAt: now - 2 * DAY,
      deadline: day0.getTime() + 4 * DAY + 20 * HOUR,
      bonus: t.bonus,
      tasks: t.tasks.map((task, i) => ({ id: `demo-task-${i}`, label: task.label, points: task.points, critical: !!task.critical, doneAt: i === 0 ? now - DAY : undefined })),
    },
  ]
  for (const task of missions[0].tasks) {
    if (task.doneAt) events.push({ id: id(), kind: 'love', at: task.doneAt, label: task.label, category: 'appreciate', points: task.points, missionTaskId: task.id })
  }
  return { startedAt, events: events.filter((e) => e.at <= now), missions }
}

function pickAction(a: (typeof LOVE_ACTIONS)[number]) {
  return { label: a.label, category: a.category, points: a.points }
}
