import { createRootRoute, Outlet } from '@tanstack/react-router'
import { FeedbackToasts, TierTakeover } from '@/components/Feedback'
import { TabBar } from '@/components/TabBar'
import { GameProvider } from '@/state/game'

export const Route = createRootRoute({
  component: () => (
    <GameProvider>
      <main className="mx-auto min-h-dvh max-w-lg pb-28">
        <Outlet />
      </main>
      <TabBar />
      <FeedbackToasts />
      <TierTakeover />
    </GameProvider>
  ),
})
