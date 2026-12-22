import { createHashRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { ErrorPage } from './ErrorPage.tsx'
import { HomePage } from './HomePage.tsx'
import { Layout } from './Layout.tsx'
import { modules } from './modules.ts'
import { MorePage } from './MorePage.tsx'
import { SettingsPage } from './SettingsPage.tsx'

// Endereços com # porque o GitHub Pages não sabe abrir rotas internas direto.
const router = createHashRouter([
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    // Aparece por um instante, enquanto o código do módulo carrega.
    hydrateFallbackElement: <p className="p-8 text-muted">Abrindo...</p>,
    children: [
      { path: '/', element: <HomePage /> },
      ...modules.flatMap((module) => module.routes),
      { path: '/mais', element: <MorePage /> },
      { path: '/lixeira', lazy: () => import('./TrashPage.tsx') },
      { path: '/backup', lazy: () => import('./BackupPage.tsx') },
      { path: '/configuracoes', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}
