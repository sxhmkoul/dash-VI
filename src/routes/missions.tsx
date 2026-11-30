import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { HeartEmblem } from '@/components/HeartEmblem'
import { PageHeader, Section } from '@/components/Rows'
import { Button } from '@/components/ui/button'
import { Choice } from '@/components/ui/choice'
import { Drawer, DrawerClose, DrawerContent, DrawerTrigger } from '@/components/ui/drawer'
import { MISSION_TEMPLATES } from '@/engine/catalog'
import { LOVE_RULES } from '@/engine/love'
import { DAY, type Mission } from '@/engine/types'
import { relative } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useGame } from '@/state/game'
import { useStore } from '@/state/store'

export const Route = createFileRoute('/missions')({ component: Missions })

function toLocalInput(at: number) {
  const d = new Date(at)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

function NewMissionDrawer() {
  const addMission = useStore((s) => s.addMission)
  const [templateId, setTemplateId] = useState(MISSION_TEMPLATES[0].id)
  const template = MISSION_TEMPLATES.find((t) => t.id === templateId)!
  const [title, setTitle] = useState('')
  const [deadline, setDeadline] = useState(() => {
    const d = new Date(Date.now() + 3 * DAY)
    d.setHours(19, 0, 0, 0)
    return toLocalInput(d.getTime())
  })

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="heart" size="lg">Start a mission</Button>
      </DrawerTrigger>
      <DrawerContent title="Start a mission" description="Pick the moment, set the deadline, then do the prep before it arrives.">
        <div className="space-y-5">
          <Choice
            label="Moment"
            value={templateId}
            onChange={(v) => setTemplateId(v)}
            accent="bg-flamingo text-dusk"
            options={MISSION_TEMPLATES.map((t) => ({ value: t.id, label: t.title, hint: `${t.tasks.length} tasks, +${t.bonus} if all done` }))}
          />
          <label className="block">
            <span className="mb-1.5 block text-caption text-shell-faint">Name it (optional)</span>
            <input
              className="h-12 w-full rounded-2xl bg-shell/6 px-4 text-lead text-shell outline-none placeholder:text-shell-faint focus:bg-shell/10"
              placeholder={template.title}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-caption text-shell-faint">Deadline</span>
            <input
              type="datetime-local"
              className="h-12 w-full rounded-2xl bg-shell/6 px-4 text-lead text-shell outline-none [color-scheme:dark] focus:bg-shell/10"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </label>
          <ul className="space-y-1 text-body text-shell-dim">
            {template.tasks.map((t) => (
              <li key={t.label} className="flex justify-between gap-3">
                <span>
                  {t.label}
                  {t.critical && <span className="text-ember">, don’t forget</span>}
                </span>
                <span className="text-flamingo">+{t.points}</span>
              </li>
            ))}
          </ul>
          <DrawerClose asChild>
            <Button
              variant="heart"
              size="lg"
              className="w-full"
              onClick={() => {
                addMission(template, new Date(deadline).getTime(), title)
                setTitle('')
              }}
            >
              Start mission
            </Button>
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function TaskCheck({ done, critical }: { done: boolean; critical: boolean }) {
  return done ? (
    <HeartEmblem tier="love" size={26} animated={false} />
  ) : (
    <span className={cn('mx-[3px] block size-5 rounded-full border-[1.5px]', critical ? 'border-ember' : 'border-shell/30')} />
  )
}

function MissionBlock({ m, now, partner }: { m: Mission; now: number; partner: string }) {
  const toggleTask = useStore((s) => s.toggleTask)
  const removeMission = useStore((s) => s.removeMission)
  const done = m.tasks.filter((t) => t.doneAt).length
  const over = m.deadline <= now
  const allDone = done === m.tasks.length
  const urgent = !over && m.deadline - now < DAY

  const forgotten = m.tasks.filter((t) => t.critical && !t.doneAt)
  const outcome = over
    ? allDone
      ? `Every task done. +${m.bonus} bonus earned.`
      : forgotten.length
        ? `Forgot ${forgotten.length} critical task${forgotten.length > 1 ? 's' : ''}. That cost you ${forgotten.reduce((s, t) => s + Math.max(LOVE_RULES.criticalMin, t.points * LOVE_RULES.criticalMultiplier), 0)}.`
        : 'Done, without the bonus.'
    : null

  return (
    <article className="pt-9">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display-italic text-display text-shell">{m.title}</h2>
        <span className={cn('shrink-0 text-body tabular-nums', over ? 'text-shell-faint' : urgent ? 'text-ember' : 'text-flamingo')}>
          {over ? 'Over' : relative(m.deadline, now)}
        </span>
      </div>
      <p className="mt-1 text-caption text-shell-faint">
        {outcome ?? `${done} of ${m.tasks.length} done. Finish all by ${new Date(m.deadline).toLocaleDateString(undefined, { weekday: 'long' })} for +${m.bonus}.`}
      </p>
      <ul className="mt-3">
        {m.tasks.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              disabled={over}
              onClick={() => toggleTask(m.id, t.id)}
              className="-mx-3 flex min-h-13 w-[calc(100%+1.5rem)] items-center gap-3 rounded-2xl px-3 py-2 text-left active:bg-shell/8 disabled:active:bg-transparent"
              aria-pressed={!!t.doneAt}
            >
              <TaskCheck done={!!t.doneAt} critical={t.critical} />
              <span className="min-w-0 flex-1">
                <span className={cn('block text-body', t.doneAt ? 'text-shell-dim line-through decoration-shell/30' : 'text-shell')}>{t.label}</span>
                <span className={cn('block text-caption', t.critical && !t.doneAt ? 'text-ember' : 'text-shell-faint')}>
                  {t.critical ? `Don’t forget. Costs ${Math.max(LOVE_RULES.criticalMin, t.points * LOVE_RULES.criticalMultiplier)} if you do.` : `${partner} will appreciate this`}
                </span>
              </span>
              <span className="text-body text-flamingo">+{t.points}</span>
            </button>
          </li>
        ))}
      </ul>
      <Button variant="ghost" size="sm" className="-ml-4 mt-1" onClick={() => removeMission(m.id)}>
        Remove mission
      </Button>
    </article>
  )
}

function Missions() {
  const { missions, now, settings } = useGame()
  const active = missions.filter((m) => m.deadline > now).sort((a, b) => a.deadline - b.deadline)
  const past = missions.filter((m) => m.deadline <= now && m.deadline > now - 30 * DAY).sort((a, b) => b.deadline - a.deadline)

  return (
    <div>
      <PageHeader title="Missions">
        <p className="mt-3 max-w-[34ch] text-lead text-shell-dim">
          Prep for the moments that matter. Do it all for a bonus. Forget a critical task and it costs you.
        </p>
        <div className="mt-6">
          <NewMissionDrawer />
        </div>
      </PageHeader>

      <div className="px-5">
        {active.length === 0 && (
          <p className="pt-9 text-body text-shell-dim">
            No missions running. Start one for her birthday, your anniversary, or the day she gets back from a trip.
          </p>
        )}
        {active.map((m) => (
          <MissionBlock key={m.id} m={m} now={now} partner={settings.partner} />
        ))}
      </div>

      {past.length > 0 && (
        <Section title="Last 30 days">
          {past.map((m) => (
            <MissionBlock key={m.id} m={m} now={now} partner={settings.partner} />
          ))}
        </Section>
      )}
    </div>
  )
}
