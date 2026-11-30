import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LoveAction, MissionTemplate } from '@/engine/catalog'
import type {
  AppEvent,
  LoveEvent,
  MealKind,
  MealQuality,
  Millis,
  Mission,
  Source,
  TrainableStat,
} from '@/engine/types'
import { emitFeedback } from '@/platform/feedback'

const uid = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`)

export interface Settings {
  partner: string
  me: string
}

interface State {
  startedAt: Millis
  events: AppEvent[]
  missions: Mission[]
  settings: Settings
  logLove: (action: Pick<LoveAction, 'label' | 'category' | 'points'>, at?: Millis) => void
  logWorkout: (stat: TrainableStat, minutes: number, at?: Millis, source?: Source) => void
  logMeal: (meal: { meal: MealKind; quality: MealQuality; protein: boolean; label?: string }, at?: Millis) => void
  logSleep: (hours: number, at?: Millis, source?: Source) => void
  removeEvent: (id: string) => void
  addMission: (template: MissionTemplate, deadline: Millis, title?: string) => void
  toggleTask: (missionId: string, taskId: string) => void
  removeMission: (id: string) => void
  updateSettings: (s: Partial<Settings>) => void
  replaceAll: (data: { startedAt: Millis; events: AppEvent[]; missions: Mission[] }) => void
  reset: () => void
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      startedAt: Date.now(),
      events: [],
      missions: [],
      settings: { partner: 'Isha', me: 'You' },

      logLove: (action, at = Date.now()) => {
        const event: LoveEvent = { id: uid(), kind: 'love', at, label: action.label, category: action.category, points: action.points }
        set((s) => ({ events: [...s.events, event] }))
        emitFeedback({ domain: 'heart', delta: action.points, label: action.label })
      },
      logWorkout: (stat, minutes, at = Date.now(), source = 'manual') => {
        set((s) => ({ events: [...s.events, { id: uid(), kind: 'workout', at, stat, minutes, source }] }))
        emitFeedback({ domain: 'body', delta: 1, label: `${minutes} min logged` })
      },
      logMeal: (meal, at = Date.now()) => {
        set((s) => ({ events: [...s.events, { id: uid(), kind: 'meal', at, ...meal }] }))
        emitFeedback({ domain: 'fuel', delta: meal.quality === 'junk' ? -1 : 1, label: 'Meal logged' })
      },
      logSleep: (hours, at = Date.now(), source = 'manual') => {
        set((s) => ({ events: [...s.events, { id: uid(), kind: 'sleep', at, hours, source }] }))
        emitFeedback({ domain: 'body', delta: 1, label: `${hours}h of sleep logged` })
      },
      removeEvent: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      addMission: (template, deadline, title) => {
        const mission: Mission = {
          id: uid(),
          title: title?.trim() || template.title,
          createdAt: Date.now(),
          deadline,
          bonus: template.bonus,
          tasks: template.tasks.map((t) => ({ id: uid(), label: t.label, points: t.points, critical: !!t.critical, cost: t.cost })),
        }
        set((s) => ({ missions: [...s.missions, mission] }))
      },
      toggleTask: (missionId, taskId) => {
        const mission = get().missions.find((m) => m.id === missionId)
        const task = mission?.tasks.find((t) => t.id === taskId)
        if (!mission || !task) return
        const now = Date.now()
        if (task.doneAt) {
          set((s) => ({
            events: s.events.filter((e) => !(e.kind === 'love' && e.missionTaskId === taskId)),
            missions: s.missions.map((m) =>
              m.id === missionId ? { ...m, tasks: m.tasks.map((t) => (t.id === taskId ? { ...t, doneAt: undefined } : t)) } : m,
            ),
          }))
          emitFeedback({ domain: 'heart', delta: -task.points, label: `Unticked: ${task.label}` })
        } else {
          const event: LoveEvent = { id: uid(), kind: 'love', at: now, label: task.label, category: 'appreciate', points: task.points, missionTaskId: taskId }
          set((s) => ({
            events: [...s.events, event],
            missions: s.missions.map((m) =>
              m.id === missionId ? { ...m, tasks: m.tasks.map((t) => (t.id === taskId ? { ...t, doneAt: now } : t)) } : m,
            ),
          }))
          emitFeedback({ domain: 'heart', delta: task.points, label: task.label })
        }
      },
      removeMission: (id) => {
        const mission = get().missions.find((m) => m.id === id)
        const taskIds = new Set(mission?.tasks.map((t) => t.id))
        set((s) => ({
          missions: s.missions.filter((m) => m.id !== id),
          events: s.events.filter((e) => !(e.kind === 'love' && e.missionTaskId && taskIds.has(e.missionTaskId))),
        }))
      },

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      replaceAll: (data) => set(data),
      reset: () => set({ startedAt: Date.now(), events: [], missions: [] }),
    }),
    { name: 'dash-vi', version: 1 },
  ),
)
