import { useEffect, useRef, useState } from 'react'
import { TIERS, type Tier } from '@/engine/love'
import { onFeedback, type Feedback } from '@/platform/feedback'
import { useGame } from '@/state/game'
import { cn } from '@/lib/utils'
import { HeartEmblem } from './HeartEmblem'
import { Sky } from './Sky'
import { Button } from './ui/button'

const DOMAIN_TEXT = { heart: 'text-flamingo', body: 'text-seafoam', fuel: 'text-sodium', mission: 'text-flamingo' } as const

/** The game's signature moment: a heart slides in from the right edge with a chime. */
export function FeedbackToasts() {
  const [items, setItems] = useState<Feedback[]>([])
  useEffect(
    () =>
      onFeedback((f) => {
        setItems((xs) => [...xs.slice(-2), f])
        setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== f.id)), 2600)
      }),
    [],
  )
  return (
    <div className="pointer-events-none fixed top-[30%] right-0 z-[60] flex flex-col items-end gap-2" aria-live="polite">
      {items.map((f) => {
        const isHeart = f.domain === 'heart'
        const loss = f.delta < 0
        return (
          <div
            key={f.id}
            className="flex animate-toast-in items-center gap-3 rounded-l-full bg-dusk-raised/95 py-2 pr-5 pl-3 shadow-[0_12px_40px_-12px_rgba(255,95,162,0.45)] backdrop-blur"
          >
            {isHeart ? (
              <HeartEmblem tier={loss ? 'cold' : 'love'} size={30} animated={false} />
            ) : (
              <span className={cn('size-2.5 rounded-full', f.domain === 'body' ? 'bg-seafoam' : 'bg-sodium')} />
            )}
            <div className="flex flex-col">
              {isHeart && (
                <span className={cn('font-display-italic text-title leading-none', loss ? 'text-bruise' : 'text-flamingo')}>
                  {loss ? `−${Math.abs(f.delta)}` : `+${f.delta}`}
                </span>
              )}
              <span className={cn('max-w-52 truncate text-caption', isHeart ? 'text-shell-dim' : DOMAIN_TEXT[f.domain])}>{f.label}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** Full-screen moment when the relationship crosses a tier, up or down. */
export function TierTakeover() {
  const { love, settings } = useGame()
  const prev = useRef<Tier | null>(null)
  const [shown, setShown] = useState<{ tier: Tier; up: boolean } | null>(null)

  useEffect(() => {
    const before = prev.current
    prev.current = love.tier
    if (before && before.key !== love.tier.key) {
      const up = TIERS.indexOf(love.tier) > TIERS.findIndex((t) => t.key === before.key)
      setShown({ tier: love.tier, up })
    }
  }, [love.tier])

  if (!shown) return null
  return (
    <div className="fixed inset-0 z-[70] animate-rise" role="dialog" aria-modal aria-label={`${shown.tier.name} with ${settings.partner}`}>
      <Sky tier={shown.tier.key} height="100dvh" sunX={0.5} sunSize={150} horizon={0.56}>
        <div className="flex h-full flex-col justify-end px-6 pb-safe">
          <p className="text-lead text-shell-dim">{shown.up ? 'You and ' + settings.partner + ' are now' : 'You’ve slipped to'}</p>
          <h2 className="mt-1 font-display-italic text-hero text-shell">{shown.tier.name}</h2>
          <p className="mt-3 max-w-[30ch] text-lead text-shell-dim">{shown.tier.meaning}</p>
          <Button className="mt-8 mb-6 self-start" size="lg" onClick={() => setShown(null)}>
            {shown.up ? 'Keep it up' : 'I’ll fix it'}
          </Button>
        </div>
      </Sky>
    </div>
  )
}
