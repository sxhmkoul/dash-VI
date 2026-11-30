import { createFileRoute } from '@tanstack/react-router'
import { HeartEmblem } from '@/components/HeartEmblem'
import { ActionRow, Meter, Section } from '@/components/Rows'
import { Sparkline } from '@/components/Sparkline'
import { Button } from '@/components/ui/button'
import { LOVE_ACTIONS, LOVE_GROUPS } from '@/engine/catalog'
import { TIERS } from '@/engine/love'
import { HOUR } from '@/engine/types'
import { shortDay, signed, span } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useGame } from '@/state/game'
import { useStore } from '@/state/store'
import { SKIES } from '@/components/Sky'

export const Route = createFileRoute('/partner')({ component: Partner })

function Monogram({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn('grid size-16 place-items-center rounded-full font-display-italic text-display', className)} aria-hidden>
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  )
}

function Partner() {
  const { love, settings, now, loveEvents } = useGame()
  const logLove = useStore((s) => s.logLove)
  const removeEvent = useStore((s) => s.removeEvent)
  const tierIndex = TIERS.indexOf(love.tier)
  const sky = SKIES[love.tier.key].sky
  const lastLogged = [...loveEvents].filter((e) => !e.missionTaskId).sort((a, b) => b.at - a.at)[0]
  const canUndo = lastLogged && now - lastLogged.at < 15 * 60_000

  return (
    <div>
      {/* Partner menu: you, the heart, her. Tinted by the current sky. */}
      <header
        className="px-5 pt-safe pb-8"
        style={{ background: `linear-gradient(180deg, ${sky[2]}cc, ${sky[0]}88 55%, transparent)` }}
      >
        <div className="flex items-center justify-center gap-3 pt-8">
          <Monogram name={settings.me} className="bg-shell/12 text-shell" />
          <HeartEmblem tier={love.tier.key} size={84} title={love.tier.name} />
          <Monogram name={settings.partner} className="bg-flamingo/20 text-flamingo" />
        </div>
        <h1 className="mt-6 text-center font-display-italic text-hero text-shell">{love.tier.name}</h1>
        <p className="mt-2 text-center text-lead text-shell-dim">{love.tier.meaning}</p>

        {/* Four-tier track with the score marker. */}
        <div className="mx-auto mt-6 max-w-sm" aria-label={`Score ${Math.round(love.score)} of 100`}>
          <div className="relative flex gap-1">
            {TIERS.map((t, i) => {
              const max = TIERS[i + 1]?.min ?? 100
              const fill = Math.max(0, Math.min(1, (love.score - t.min) / (max - t.min)))
              return (
                <div key={t.key} className="h-1.5 flex-1 overflow-hidden rounded-full bg-shell/10" style={{ flexGrow: max - t.min }}>
                  <div className={cn('h-full', i <= tierIndex ? 'bg-flamingo' : '')} style={{ width: `${fill * 100}%` }} />
                </div>
              )
            })}
          </div>
          <div className="mt-2 flex justify-between text-caption text-shell-faint">
            <span>{Math.round(love.score)} of 100</span>
            <span>{TIERS[tierIndex + 1] ? `${Math.ceil(TIERS[tierIndex + 1].min - love.score)} to ${TIERS[tierIndex + 1].name}` : 'Top tier'}</span>
          </div>
        </div>
      </header>

      <section className="px-5" aria-label="Drain">
        <p className={cn('text-body', love.hoursUntilDecay > 0 ? 'text-shell-dim' : 'text-bruise')}>
          {love.hoursUntilDecay > 0
            ? `No drain for another ${span(love.hoursUntilDecay * HOUR)}. Every real moment resets the clock.`
            : `Draining ${love.decayPerDay} points a day, and it speeds up. Last real moment ${span(now - love.lastPositiveAt)} ago.`}
        </p>
        <div className="mt-5">
          <Sparkline samples={love.samples} />
          <p className="mt-2 text-caption text-shell-faint">Last two weeks</p>
        </div>
      </section>

      <Section title="Windows" aside="Miss one and it costs you">
        <ul className="space-y-4">
          {love.windows.map((w) => {
            const left = w.deadline - now
            const frac = left / (w.hours * HOUR)
            return (
              <li key={w.key}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-body text-shell">{w.label}</span>
                  <span className={cn('text-body tabular-nums', frac < 0.2 ? 'text-ember' : 'text-flamingo')}>{span(left)} left</span>
                </div>
                <Meter value={frac} className="mt-2" barClass={frac < 0.2 ? 'bg-ember' : 'bg-flamingo'} />
                <p className="mt-1.5 text-caption text-shell-faint">−{w.penalty} if it closes. Resets every {span(w.hours * HOUR)}.</p>
              </li>
            )
          })}
        </ul>
      </Section>

      {LOVE_GROUPS.map((g) => (
        <Section key={g.category} title={g.category === 'appreciate' ? `${settings.partner} will appreciate this` : g.title} aside={g.hint}>
          {LOVE_ACTIONS.filter((a) => a.category === g.category).map((a) => (
            <ActionRow
              key={a.id}
              label={a.label}
              value={signed(a.points)}
              valueClass={a.points < 0 ? 'text-bruise' : 'text-flamingo'}
              onPress={() => logLove(a)}
            />
          ))}
        </Section>
      ))}

      <Section
        title="History"
        aside={
          canUndo ? (
            <Button variant="ghost" size="sm" className="-mr-3" onClick={() => removeEvent(lastLogged.id)}>
              Undo last log
            </Button>
          ) : undefined
        }
      >
        {love.ledger.length === 0 ? (
          <p className="text-body text-shell-dim">Nothing yet. Log the first thing you do for {settings.partner} today.</p>
        ) : (
          [...love.ledger]
            .filter((l) => !(l.kind === 'decay' && Math.abs(l.delta) < 0.5))
            .reverse()
            .slice(0, 14)
            .map((l, i) => (
              <ActionRow
                key={i}
                label={l.label}
                detail={l.note ? `${shortDay(l.at, now)}, ${l.note}` : shortDay(l.at, now)}
                value={signed(l.delta, Number.isInteger(l.delta) ? 0 : 1)}
                valueClass={l.delta < 0 ? 'text-bruise' : l.delta === 0 ? 'text-shell-faint' : 'text-flamingo'}
              />
            ))
        )}
      </Section>
    </div>
  )
}
