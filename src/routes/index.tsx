import { createFileRoute, Link } from '@tanstack/react-router'
import { ActionRow, DOMAIN, Section } from '@/components/Rows'
import { SettingsDrawer } from '@/components/SettingsDrawer'
import { Sky } from '@/components/Sky'
import type { Domain, Upcoming } from '@/engine/upcoming'
import { dayLabel, relative, span } from '@/lib/format'
import { suggestions } from '@/lib/suggest'
import { cn } from '@/lib/utils'
import { useGame } from '@/state/game'
import { useStore } from '@/state/store'

export const Route = createFileRoute('/')({ component: Horizon })

const DOMAIN_ROUTE: Record<Domain, string> = { heart: '/partner', body: '/body', fuel: '/fuel', mission: '/missions' }
const DOMAIN_NAME = (d: Domain, partner: string) => ({ heart: partner, body: 'Body', fuel: 'Fuel', mission: 'Mission' })[d]

function Horizon() {
  const game = useGame()
  const { love, settings, now, next } = game
  const logLove = useStore((s) => s.logLove)
  const toggleTask = useStore((s) => s.toggleTask)

  // One line per domain: the most pressing thing in each, most pressing domain first.
  const byDomain = new Map<Domain, Upcoming>()
  for (const u of next) {
    const cur = byDomain.get(u.domain)
    const urgency = (x: Upcoming) => (x.live ? x.at - now : x.at - now + 1e12)
    if (!cur || urgency(u) < urgency(cur)) byDomain.set(u.domain, u)
  }
  const vitals = [...byDomain.values()].sort((a, b) => (a.live ? a.at : a.at + 1e12) - (b.live ? b.at : b.at + 1e12))

  const drain =
    love.hoursUntilDecay > 0
      ? null
      : `Draining ${love.decayPerDay} a day. Last real moment ${span(now - love.lastPositiveAt)} ago.`

  return (
    <div>
      <Sky tier={love.tier.key} height="min(60dvh, 520px)" label={`Relationship: ${love.tier.name}`}>
        <div className="flex items-start justify-between px-5 pt-safe">
          <p className="pt-1 text-caption text-shell/80">{dayLabel(now)}</p>
          <SettingsDrawer />
        </div>
      </Sky>

      <header className="relative -mt-24 px-5">
        <h1 className="font-display-italic text-hero text-shell drop-shadow-[0_2px_18px_rgba(30,20,51,0.9)]">{love.tier.name}</h1>
        <p className="mt-2 text-lead text-shell-dim">
          with {settings.partner}, {Math.round(love.score)} of 100
        </p>
        {drain && <p className="mt-1 text-body text-bruise">{drain}</p>}
      </header>

      <section className="px-5 pt-7" aria-label="What’s next">
        <ul className="space-y-1">
          {vitals.map((u) => {
            const d = DOMAIN[u.domain]
            const soon = u.live && u.at - now < 6 * 3_600_000
            return (
              <li key={u.key}>
                <Link
                  to={DOMAIN_ROUTE[u.domain]}
                  className="-mx-3 flex min-h-14 items-center gap-4 rounded-2xl px-3 py-2 active:bg-shell/8"
                >
                  <span className={cn('h-8 w-[3px] shrink-0 rounded-full', d.bg)} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-caption text-shell-faint">{DOMAIN_NAME(u.domain, settings.partner)}</span>
                    <span className="block truncate text-body text-shell">{u.title}</span>
                  </span>
                  <span className="text-right">
                    <span className={cn('block text-body tabular-nums', soon ? 'text-ember' : d.text)}>
                      {u.domain === 'fuel' && u.live ? 'now' : relative(u.at, now)}
                    </span>
                    {u.stakes && <span className="block text-caption text-shell-faint">{u.stakes}</span>}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <Section title={`${settings.partner} will appreciate this`} aside="Tap when it’s done">
        <div>
          {suggestions(game).map((s) => (
            <ActionRow
              key={s.key}
              label={s.label}
              detail={s.detail}
              value={`+${s.points}`}
              valueClass={s.kind === 'mission' && s.critical ? 'text-ember' : 'text-flamingo'}
              onPress={() => (s.kind === 'mission' ? toggleTask(s.missionId, s.taskId) : logLove(s.action))}
            />
          ))}
        </div>
      </Section>
    </div>
  )
}
