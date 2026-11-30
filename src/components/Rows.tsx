import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export const DOMAIN = {
  heart: { text: 'text-flamingo', bg: 'bg-flamingo', soft: 'bg-flamingo/12' },
  body: { text: 'text-seafoam', bg: 'bg-seafoam', soft: 'bg-seafoam/12' },
  fuel: { text: 'text-sodium', bg: 'bg-sodium', soft: 'bg-sodium/12' },
  mission: { text: 'text-ember', bg: 'bg-ember', soft: 'bg-ember/12' },
} as const

export function Section({ title, aside, children, className }: { title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('px-5 pt-9', className)}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-display-italic text-title text-shell">{title}</h2>
        {aside && <div className="text-caption text-shell-faint">{aside}</div>}
      </div>
      {children}
    </section>
  )
}

/** A tappable line item. Rows sit on the page, grouped by tone, never boxed in cards. */
export function ActionRow({
  label,
  detail,
  value,
  valueClass,
  onPress,
  leading,
}: {
  label: ReactNode
  detail?: ReactNode
  value?: ReactNode
  valueClass?: string
  onPress?: () => void
  leading?: ReactNode
}) {
  const Comp = onPress ? 'button' : 'div'
  return (
    <Comp
      type={onPress ? 'button' : undefined}
      onClick={onPress}
      className={cn(
        '-mx-3 flex min-h-13 w-[calc(100%+1.5rem)] items-center gap-3 rounded-2xl px-3 py-2.5 text-left',
        onPress && 'transition-colors active:bg-shell/8',
      )}
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block text-body text-shell">{label}</span>
        {detail && <span className="block text-caption text-shell-faint">{detail}</span>}
      </span>
      {value !== undefined && <span className={cn('shrink-0 text-body tabular-nums', valueClass)}>{value}</span>}
    </Comp>
  )
}

export function Meter({ value, className, barClass }: { value: number; className?: string; barClass: string }) {
  return (
    <div className={cn('h-1.5 overflow-hidden rounded-full bg-shell/8', className)} role="presentation">
      <div className={cn('h-full rounded-full transition-[width] duration-700', barClass)} style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  )
}

export function PageHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <header className="px-5 pt-safe">
      <h1 className="pt-6 font-display-italic text-hero text-shell">{title}</h1>
      {children}
    </header>
  )
}
