import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { ActionRow, Meter, PageHeader, Section } from '@/components/Rows'
import { Button } from '@/components/ui/button'
import { Choice } from '@/components/ui/choice'
import { Drawer, DrawerClose, DrawerContent, DrawerTrigger } from '@/components/ui/drawer'
import { MEAL_HOURS } from '@/engine/fuel'
import type { MealKind, MealQuality } from '@/engine/types'
import { clock, span } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useGame } from '@/state/game'
import { useStore } from '@/state/store'

export const Route = createFileRoute('/fuel')({ component: Fuel })

const MEAL_LABEL: Record<MealKind, string> = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' }
const QUALITY: Record<MealQuality, { label: string; hint: string; cls: string }> = {
  clean: { label: 'Clean', hint: `Keeps you going ${MEAL_HOURS.clean}h`, cls: 'text-seafoam' },
  okay: { label: 'Okay', hint: `${MEAL_HOURS.okay}h`, cls: 'text-shell-dim' },
  junk: { label: 'Junk', hint: `${MEAL_HOURS.junk}h, and it shows`, cls: 'text-ember' },
}

function mealForHour(h: number): MealKind {
  if (h < 11) return 'breakfast'
  if (h < 16) return 'lunch'
  if (h >= 18 && h < 23) return 'dinner'
  return 'snack'
}

function MealDrawer() {
  const logMeal = useStore((s) => s.logMeal)
  const [meal, setMeal] = useState<MealKind>(() => mealForHour(new Date().getHours()))
  const [quality, setQuality] = useState<MealQuality>('clean')
  const [protein, setProtein] = useState<'yes' | 'no'>('yes')
  const [label, setLabel] = useState('')

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="fuel" size="lg">Log a meal</Button>
      </DrawerTrigger>
      <DrawerContent title="Log a meal" description="Protein right after a workout opens your next window sooner.">
        <div className="space-y-5">
          <Choice label="Meal" value={meal} onChange={setMeal} accent="bg-sodium text-dusk" options={(Object.keys(MEAL_LABEL) as MealKind[]).map((k) => ({ value: k, label: MEAL_LABEL[k] }))} />
          <Choice label="How clean" value={quality} onChange={setQuality} accent="bg-sodium text-dusk" options={(Object.keys(QUALITY) as MealQuality[]).map((k) => ({ value: k, label: QUALITY[k].label, hint: QUALITY[k].hint }))} />
          <Choice
            label="Protein"
            value={protein}
            onChange={setProtein}
            accent="bg-sodium text-dusk"
            options={[{ value: 'yes', label: 'Has protein' }, { value: 'no', label: 'No protein' }]}
          />
          <label className="block">
            <span className="mb-1.5 block text-caption text-shell-faint">What was it (optional)</span>
            <input
              className="h-12 w-full rounded-2xl bg-shell/6 px-4 text-lead text-shell outline-none placeholder:text-shell-faint focus:bg-shell/10"
              placeholder="Grilled chicken, rice"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </label>
          <DrawerClose asChild>
            <Button
              variant="fuel"
              size="lg"
              className="w-full"
              onClick={() => {
                logMeal({ meal, quality, protein: protein === 'yes', label: label.trim() || undefined })
                setLabel('')
              }}
            >
              Log {MEAL_LABEL[meal].toLowerCase()}
            </Button>
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function Fuel() {
  const { hunger, today, now } = useGame()
  const last = hunger.lastMeal
  let headline: string
  let headClass = 'text-sodium'
  if (hunger.status === 'unknown') { headline = 'Running on nothing'; headClass = 'text-shell' }
  else if (hunger.status === 'fed') headline = `Hungry in ${span(hunger.hungryAt! - now)}`
  else if (hunger.status === 'hungry') headline = 'You’re hungry'
  else { headline = 'You’re starving'; headClass = 'text-ember' }

  return (
    <div>
      <PageHeader title="Fuel">
        <p className={cn('mt-5 font-display-italic text-display', headClass)}>{headline}</p>
        <Meter value={hunger.fuel} className="mt-4 h-2" barClass="bg-sodium" />
        <p className="mt-3 text-body text-shell-dim">
          {last
            ? `Last ate ${span(now - last.at)} ago: ${last.label ?? MEAL_LABEL[last.meal].toLowerCase()}, ${QUALITY[last.quality].label.toLowerCase()}.`
            : 'Log what you eat. Hunger shows up here and slows your workouts.'}
        </p>
        <div className="mt-6">
          <MealDrawer />
        </div>
      </PageHeader>

      <Section
        title="Today"
        aside={today.meals.length ? `${today.meals.length} meal${today.meals.length === 1 ? '' : 's'}, ${today.protein} with protein${today.junk ? `, ${today.junk} junk` : ''}` : undefined}
      >
        {today.meals.length === 0 ? (
          <p className="text-body text-shell-dim">Nothing logged today.</p>
        ) : (
          today.meals.map((m) => (
            <ActionRow
              key={m.id}
              label={m.label ?? MEAL_LABEL[m.meal]}
              detail={`${clock(m.at)}${m.label ? `, ${MEAL_LABEL[m.meal].toLowerCase()}` : ''}${m.protein ? ', protein' : ''}`}
              value={QUALITY[m.quality].label}
              valueClass={QUALITY[m.quality].cls}
            />
          ))
        )}
      </Section>

      <Section title="The stakes">
        <ul className="space-y-2 text-body text-shell-dim">
          <li>Hungry halves your workout gains. Starving cuts them to a quarter.</li>
          <li>Junk food runs out in {MEAL_HOURS.junk} hours instead of {MEAL_HOURS.clean}.</li>
          <li>Protein within 3 hours of training opens your next window early.</li>
        </ul>
      </Section>
    </div>
  )
}
