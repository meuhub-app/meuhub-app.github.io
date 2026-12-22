import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App.tsx'
import { listenForInstallPrompt } from './installPrompt.ts'
import { paintSystemBar } from '../shared/preference.ts'

listenForInstallPrompt()
paintSystemBar()
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintSystemBar)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Se falhar, nada se perde: tenta de novo na próxima vez que o app abrir.
import('../shared/db/trash.ts').then(({ purgeTrash }) => purgeTrash()).catch(console.warn)

// Pede ao navegador para nunca apagar os dados sozinho. O resultado aparece em Configurações.
navigator.storage?.persist?.().catch(console.warn)
