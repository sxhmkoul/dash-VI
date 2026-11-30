import { DAY, HOUR } from '@/engine/types'

const MIN = 60_000

/** "25 min", "7h 20m", "3 days" — compact, for countdown rows. */
export function span(ms: number): string {
  const abs = Math.abs(ms)
  if (abs < HOUR) return `${Math.max(1, Math.round(abs / MIN))} min`
  if (abs < 24 * HOUR) {
    const h = Math.floor(abs / HOUR)
    const m = Math.round((abs - h * HOUR) / MIN)
    return m === 0 || h >= 10 ? `${h}h` : `${h}h ${m}m`
  }
  const d = Math.round(abs / DAY)
  return d === 1 ? '1 day' : `${d} days`
}

export function relative(at: number, now: number): string {
  const diff = at - now
  if (Math.abs(diff) < MIN) return 'now'
  return diff > 0 ? `in ${span(diff)}` : `${span(diff)} ago`
}

export function clock(at: number): string {
  return new Date(at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function dayLabel(at: number): string {
  return new Date(at).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
}

export function shortDay(at: number, now: number): string {
  const d = new Date(at)
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const diffDays = Math.floor((today.getTime() - new Date(d).setHours(0, 0, 0, 0)) / DAY)
  if (diffDays === 0) return `Today, ${clock(at)}`
  if (diffDays === 1) return `Yesterday, ${clock(at)}`
  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

export function signed(n: number, digits = 0): string {
  const v = n.toFixed(digits)
  return n > 0 ? `+${v}` : n < 0 ? `−${v.slice(1)}` : v
}
