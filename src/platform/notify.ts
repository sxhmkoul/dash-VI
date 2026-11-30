import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import type { Upcoming } from '@/engine/upcoming'
import { span } from '@/lib/format'

export interface PlannedReminder {
  id: number
  at: number
  title: string
  body: string
}

function hash(key: string): number {
  let h = 0
  for (let i = 0; i < key.length; i++) h = (Math.imul(31, h) + key.charCodeAt(i)) | 0
  return Math.abs(h) % 2_000_000_000
}

/** Turns upcoming deadlines into on-device reminders. No server needed. */
export function planReminders(items: Upcoming[], partner: string, now: number): PlannedReminder[] {
  const out: PlannedReminder[] = []
  for (const u of items) {
    const at = u.at - u.remindBefore
    if (at <= now + 60_000) continue
    const lead = span(u.remindBefore)
    let title = u.title
    let body = ''
    switch (u.domain) {
      case 'heart':
        title = `${u.title}`
        body = `Window closes in ${lead}. Missing it costs ${u.stakes?.replace('−', '')} points. ${partner} will appreciate this.`
        break
      case 'body':
        if (u.live) body = `Closes in ${lead}. Miss it and you lose ${u.stakes?.replace('−', '')}.`
        else { title = u.title.replace('opens', 'is open'); body = 'Train now for full gains.' }
        break
      case 'fuel':
        title = 'You’re getting hungry'
        body = 'Eat something clean. Hungry workouts earn half.'
        break
      case 'mission':
        title = `${u.title}: ${lead} to go`
        body = `${u.stakes}. ${partner} will appreciate this.`
        break
    }
    out.push({ id: hash(u.key), at, title, body })
  }
  return out
}

let lastSignature = ''

export async function syncReminders(plan: PlannedReminder[]) {
  if (!Capacitor.isNativePlatform()) return
  const signature = JSON.stringify(plan.map((p) => [p.id, Math.round(p.at / 60_000)]))
  if (signature === lastSignature) return
  lastSignature = signature
  const perm = await LocalNotifications.checkPermissions()
  if (perm.display !== 'granted') {
    const asked = await LocalNotifications.requestPermissions()
    if (asked.display !== 'granted') return
  }
  const pending = await LocalNotifications.getPending()
  if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) })
  await LocalNotifications.schedule({
    notifications: plan.map((p) => ({ id: p.id, title: p.title, body: p.body, schedule: { at: new Date(p.at), allowWhileIdle: true } })),
  })
}
