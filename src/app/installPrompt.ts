import { useSyncExternalStore } from 'react'

// Evento do Chrome e do Edge que ainda não está nos tipos do TypeScript.
type InstallPrompt = Event & { prompt(): Promise<unknown> }

let current: InstallPrompt | null = null
const listeners = new Set<() => void>()

function change(event: InstallPrompt | null) {
  current = event
  listeners.forEach((listener) => listener())
}

/** O navegador avisa uma vez só, logo ao abrir: precisa ser ouvido desde o começo. */
export function listenForInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => change(event as InstallPrompt))
  window.addEventListener('appinstalled', () => change(null))
}

export function useInstallPrompt() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => current,
    () => null,
  )
}
