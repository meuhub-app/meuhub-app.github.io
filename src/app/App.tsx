import { createHashRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { ErrorPage } from './ErrorPage.tsx'
import { HomePage } from './HomePage.tsx'
import { Layout } from './Layout.tsx'
import { LockGate } from './LockGate.tsx'
import { modules } from './modules.ts'
import { MorePage } from './MorePage.tsx'

// Aparece por um instante, enquanto o código do módulo carrega.
const opening = <p className="p-8 text-muted">Abrindo...</p>

// Endereços com # porque o GitHub Pages não sabe abrir rotas internas direto.
const router = createHashRouter([
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: opening,
    children: [
      { path: '/', element: <HomePage /> },
      ...modules.flatMap((module) => module.routes),
      { path: '/mais', element: <MorePage /> },
      { path: '/inicio/cartoes', lazy: () => import('./HomeCardsPage.tsx') },
      { path: '/busca', lazy: () => import('./SearchPage.tsx') },
      { path: '/lixeira', lazy: () => import('./TrashPage.tsx') },
      { path: '/backup', lazy: () => import('./BackupPage.tsx') },
      { path: '/tour', lazy: () => import('./TourPage.tsx') },
      { path: '/configuracoes', lazy: () => import('./SettingsPage.tsx').then(({ SettingsPage }) => ({ Component: SettingsPage })) },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
  {
    errorElement: <ErrorPage />,
    hydrateFallbackElement: opening,
    children: modules.flatMap((module) => module.fullScreenRoutes ?? []),
  },
])

export function App() {
  return (
    <LockGate>
      <RouterProvider router={router} />
    </LockGate>
  )
}
