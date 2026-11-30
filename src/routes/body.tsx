import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { ActionRow, Meter, PageHeader, Section } from '@/components/Rows'
import { Button } from '@/components/ui/button'
import { Choice, Stepper } from '@/components/ui/choice'
import { Drawer, DrawerClose, DrawerContent, DrawerTrigger } from '@/components/ui/drawer'
import { baseXp, BODY_RULES, STAT_META, workoutMultiplier, type StatState } from '@/engine/body'
import type { HungerStatus, RestStatus } from '@/engine/fuel'
import { HOUR, type TrainableStat } from '@/engine/types'
import { relative, shortDay, signed, span } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useGame } from '@/state/game'
import { useStore } from '@/state/store'

export const Route = createFileRoute('/body')({ component: Body })

const HUNGER_TEXT: Record<HungerStatus, [string, string]> = {
  fed: ['Fed', 'text-seafoam'],
  hungry: ['Hungry', 'text-sodium'],
  starving: ['Starving', 'text-ember'],
  unknown: ['No meals logged', 'text-shell-faint'],
}
const REST_TEXT: Record<RestStatus, [string, string]> = {
  rested: ['Well rested', 'text-seafoam'],
  ok: ['Rested enough', 'text-shell-dim'],
  tired: ['Tired', 'text-sodium'],
  unknown: ['Sleep not logged', 'text-shell-faint'],
}

function StatBlock({ st, now }: { st: StatState; now: number }) {
  const meta = STAT_META[st.stat]
  const w = st.window
  let line: string
  let lineClass = 'text-shell-dim'
  if (!w) line = 'Never fades. Builds slowly, session by session.'
  else if (w.phase === 'resting') line = `Recovering. Window opens ${relative(w.opensAt, now)}.`
  else {
    const left = w.closesAt - now
    line = `Window open. Closes in ${span(left)}, or you lose ${BODY_RULES[st.stat as 'strength' | 'cardio'].missXp} xp.`
    lineClass = left < 6 * HOUR ? 'text-ember' : 'text-seafoam'
  }
  return (
    <div className="flex gap-5">
      <span className="flex w-14 shrink-0 flex-col items-center" aria-label={`Level ${st.level}`}>
        <span className="font-display text-hero font-medium text-seafoam">{st.level}</span>
        <span className="text-caption text-shell-faint">level</span>
      </span>
      <div className="min-w-0 flex-1 pt-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lead text-shell">{meta.label}</h3>
          <span className="text-caption text-shell-faint">drives {meta.drives.toLowerCase()}</span>
        </div>
        <Meter value={st.progress} className="mt-2" barClass="bg-seafoam" />
        <p className={cn('mt-2 text-caption', lineClass)}>{line}</p>
        {st.misses > 0 && <p className="text-caption text-bruise">Missed {st.misses} window{st.misses > 1 ? 's' : ''} so far.</p>}
      </div>
    </div>
  )
}

function WorkoutDrawer() {
  const { body } = useGame()
  const logWorkout = useStore((s) => s.logWorkout)
  const [stat, setStat] = useState<TrainableStat>('strength')
  const [minutes, setMinutes] = useState(40)
  const st = body[stat]
  const duringRest = stat !== 'focus' && st.window?.phase === 'resting'
  const { mult, reasons } = workoutMultiplier(body.hunger, body.rest, duringRest)
  const xp = Math.round(baseXp(stat, minutes) * mult)

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="body" size="lg">Log workout</Button>
      </DrawerTrigger>
      <DrawerContent title="Log workout" description="Train inside the window for full gains.">
        <div className="space-y-5">
          <Choice
            label="Type"
            value={stat}
            onChange={setStat}
            accent="bg-seafoam text-dusk"
            options={(['strength', 'cardio', 'focus'] as const).map((s) => ({ value: s, label: STAT_META[s].label, hint: STAT_META[s].verb }))}
          />
          <Stepper label="Minutes" value={minutes} onChange={setMinutes} step={5} min={5} max={180} format={(v) => `${v} min`} />
          <p className="text-body text-shell-dim">
            You’ll earn about <span className="text-seafoam">{xp} xp</span>
            {reasons.length ? `, adjusted because you’re ${reasons.join(' and ')}.` : '.'}
          </p>
          <DrawerClose asChild>
            <Button variant="body" size="lg" className="w-full" onClick={() => logWorkout(stat, minutes)}>
              Log {minutes} min of {STAT_META[stat].label.toLowerCase()}
            </Button>
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function SleepDrawer() {
  const logSleep = useStore((s) => s.logSleep)
  const [hours, setHours] = useState(7.5)
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="quiet" size="lg">Log sleep</Button>
      </DrawerTrigger>
      <DrawerContent title="Log sleep" description="Under 6 hours and you’re tired: workouts earn half. 7½ or more and they earn extra.">
        <div className="space-y-5">
          <Stepper label="Hours" value={hours} onChange={setHours} step={0.5} min={2} max={12} format={(v) => `${v}h`} />
          <DrawerClose asChild>
            <Button size="lg" className="w-full" onClick={() => logSleep(hours)}>
              Log {hours} hours of sleep
            </Button>
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function Body() {
  const { body, now } = useGame()
  const [hText, hClass] = HUNGER_TEXT[body.hunger]
  const [rText, rClass] = REST_TEXT[body.rest]
  const penalties = [body.hunger === 'hungry' && 'hungry workouts earn half', body.hunger === 'starving' && 'starving workouts earn a quarter', body.rest === 'tired' && 'tired workouts earn half']
    .filter(Boolean)
    .join(', ')

  return (
    <div>
      <PageHeader title="Body">
        <p className="mt-3 text-lead">
          <span className={hClass}>{hText}</span>
          <span className="text-shell-faint">, </span>
          <span className={rClass}>{rText.toLowerCase()}</span>
        </p>
        {penalties && <p className="mt-1 text-body text-shell-dim">Right now {penalties}.</p>}
        <div className="mt-6 flex gap-3">
          <WorkoutDrawer />
          <SleepDrawer />
        </div>
      </PageHeader>

      <section className="space-y-8 px-5 pt-10" aria-label="Stats">
        <StatBlock st={body.strength} now={now} />
        <StatBlock st={body.cardio} now={now} />
        <StatBlock st={body.focus} now={now} />
      </section>

      <Section title="Apple Health">
        <p className="text-body text-shell-dim">
          Not connected yet. Once it is, workouts, sleep and mindful minutes import on their own. Manual logging always works.
        </p>
      </Section>

      <Section title="History">
        {body.ledger.length === 0 ? (
          <p className="text-body text-shell-dim">No workouts yet. Your strength and cardio windows are already open.</p>
        ) : (
          [...body.ledger]
            .reverse()
            .slice(0, 12)
            .map((l, i) => (
              <ActionRow
                key={i}
                label={l.label}
                detail={`${STAT_META[l.stat].label}, ${shortDay(l.at, now)}`}
                value={`${signed(l.delta)} xp`}
                valueClass={l.delta < 0 ? 'text-bruise' : 'text-seafoam'}
              />
            ))
        )}
      </Section>
    </div>
  )
}
