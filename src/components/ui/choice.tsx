import { cn } from '@/lib/utils'

interface Option<T extends string> {
  value: T
  label: string
  hint?: string
}

/** A row of pill options. Accent colours the selected pill so domain colour stays meaningful. */
export function Choice<T extends string>({
  options,
  value,
  onChange,
  accent = 'bg-shell text-dusk',
  label,
}: {
  options: Option<T>[]
  value: T
  onChange: (v: T) => void
  accent?: string
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              'flex min-h-11 flex-col items-start justify-center rounded-2xl px-4 py-2 text-left transition-colors',
              on ? accent : 'bg-shell/6 text-shell',
            )}
          >
            <span className="text-body font-medium">{o.label}</span>
            {o.hint && <span className={cn('text-caption', on ? 'opacity-70' : 'text-shell-faint')}>{o.hint}</span>}
          </button>
        )
      })}
    </div>
  )
}

export function Stepper({
  value,
  onChange,
  step,
  min,
  max,
  format,
  label,
}: {
  value: number
  onChange: (v: number) => void
  step: number
  min: number
  max: number
  format: (v: number) => string
  label: string
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-shell/6 p-1.5" role="group" aria-label={label}>
      <button
        type="button"
        className="size-11 rounded-xl text-title text-shell-dim active:bg-shell/10"
        onClick={() => onChange(Math.max(min, value - step))}
        aria-label={`Less ${label.toLowerCase()}`}
      >
        −
      </button>
      <output className="font-display-italic text-display" aria-live="polite">
        {format(value)}
      </output>
      <button
        type="button"
        className="size-11 rounded-xl text-title text-shell-dim active:bg-shell/10"
        onClick={() => onChange(Math.min(max, value + step))}
        aria-label={`More ${label.toLowerCase()}`}
      >
        +
      </button>
    </div>
  )
}
