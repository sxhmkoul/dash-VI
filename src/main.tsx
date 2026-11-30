import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { demoData } from './state/demo'
import { useStore } from './state/store'
import './index.css'

// `?demo=hot|love|cold|empty` loads two weeks of sample history (for screenshots and design work).
const demo = new URLSearchParams(location.search).get('demo')
if (demo) useStore.getState().replaceAll(demoData(Date.now(), demo))

// Hash history: the Capacitor WebView serves a single index.html, so deep links never 404.
const router = createRouter({ routeTree, history: createHashHistory(), defaultPreload: 'intent' })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
