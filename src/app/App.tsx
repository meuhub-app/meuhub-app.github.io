import { createHashRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { ErrorPage } from './ErrorPage.tsx'
import { Layout } from './Layout.tsx'
import { SettingsPage } from './SettingsPage.tsx'

// Endereços com # porque o GitHub Pages não sabe abrir rotas internas direto.
const router = createHashRouter([
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/configuracoes', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/configuracoes" replace /> },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}
