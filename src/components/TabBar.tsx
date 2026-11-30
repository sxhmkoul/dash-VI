import { Link } from '@tanstack/react-router'
import { useGame } from '@/state/game'

const TABS = [
  { to: '/', label: 'Horizon', dot: 'bg-shell' },
  { to: '/partner', label: null, dot: 'bg-flamingo' },
  { to: '/body', label: 'Body', dot: 'bg-seafoam' },
  { to: '/fuel', label: 'Fuel', dot: 'bg-sodium' },
  { to: '/missions', label: 'Missions', dot: 'bg-ember' },
] as const

export function TabBar() {
  const { settings } = useGame()
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-shell/6 bg-dusk/85 pb-safe backdrop-blur-xl"
    >
      <ul className="mx-auto flex max-w-lg justify-between px-3 pt-2">
        {TABS.map((t) => (
          <li key={t.to} className="flex-1">
            <Link
              to={t.to}
              className="group flex min-h-12 flex-col items-center justify-center gap-1.5 text-caption text-shell-faint data-[status=active]:text-shell"
              activeOptions={{ exact: true }}
            >
              <span className={`size-1.5 rounded-full opacity-0 transition-opacity group-data-[status=active]:opacity-100 ${t.dot}`} />
              <span>{t.label ?? settings.partner}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
