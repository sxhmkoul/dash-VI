import { useState } from 'react'
import { useStore } from '@/state/store'
import { demoData } from '@/state/demo'
import { Button } from './ui/button'
import { Drawer, DrawerContent, DrawerTrigger } from './ui/drawer'

export function SettingsDrawer() {
  const settings = useStore((s) => s.settings)
  const update = useStore((s) => s.updateSettings)
  const reset = useStore((s) => s.reset)
  const replaceAll = useStore((s) => s.replaceAll)
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <Drawer onOpenChange={() => setConfirmReset(false)}>
      <DrawerTrigger asChild>
        <Button variant="ghost" size="sm" className="-mr-3 bg-dusk/25 backdrop-blur-sm">
          Settings
        </Button>
      </DrawerTrigger>
      <DrawerContent title="Settings">
        <div className="space-y-5">
          <label className="block">
            <span className="mb-1.5 block text-caption text-shell-faint">Her name</span>
            <input
              className="h-12 w-full rounded-2xl bg-shell/6 px-4 text-lead text-shell outline-none focus:bg-shell/10"
              value={settings.partner}
              onChange={(e) => update({ partner: e.target.value || 'Her' })}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-caption text-shell-faint">Your name</span>
            <input
              className="h-12 w-full rounded-2xl bg-shell/6 px-4 text-lead text-shell outline-none focus:bg-shell/10"
              value={settings.me}
              onChange={(e) => update({ me: e.target.value || 'You' })}
            />
          </label>
          <div className="space-y-2 pt-4">
            <p className="text-caption text-shell-faint">Sample history fills every screen with two weeks of made-up logs. It replaces your data.</p>
            <div className="flex flex-wrap gap-2">
              {(['hot', 'love', 'cold', 'empty'] as const).map((m) => (
                <Button key={m} variant="quiet" size="sm" onClick={() => replaceAll(demoData(Date.now(), m))}>
                  Sample: {m}
                </Button>
              ))}
            </div>
          </div>
          <div className="pt-4">
            {confirmReset ? (
              <div className="flex items-center gap-3">
                <Button variant="heart" onClick={() => { reset(); setConfirmReset(false) }}>Erase everything</Button>
                <Button variant="ghost" onClick={() => setConfirmReset(false)}>Keep my data</Button>
              </div>
            ) : (
              <Button variant="ghost" className="-ml-4 text-bruise" onClick={() => setConfirmReset(true)}>
                Start over from today
              </Button>
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
