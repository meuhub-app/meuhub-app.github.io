import { useSyncExternalStore } from 'react'

/** Opções de aparência. A primeira de cada lista é a padrão (igual ao index.css). */
export const appearance = {
  theme: ['light', 'dark', 'system'],
  accent: ['orange', 'blue', 'green'],
} as const
export type AppearanceName = keyof typeof appearance

export function applyAppearance(name: AppearanceName, value: string) {
  document.documentElement.dataset[name] = value
  savePreference(name, value)
  paintSystemBar()
}

/** No celular, a barra do sistema fica da cor do fundo da tela. */
export function paintSystemBar() {
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.body).backgroundColor)
}

// Aparência e rascunhos ficam no localStorage, e não no banco: a aparência é
// lida antes de a tela aparecer, e o rascunho precisa ser salvo na hora.
export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function readPreference<T extends string>(key: string, options: readonly T[], fallback: T): T {
  const saved = readStored(key)
  return options.find((option) => option === saved) ?? fallback
}

export function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Armazenamento bloqueado ou cheio: o valor vale só até fechar o app.
  }
}

const listeners = new Set<() => void>()

/** Uma lista de nomes guardada no aparelho (módulos desligados, por exemplo). A tela se refaz quando ela muda. */
export function useStoredList(key: string) {
  const read = () => readStored(key) ?? ''
  const text = useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    read,
    read,
  )
  return text.split(' ').filter(Boolean)
}

export function saveStoredList(key: string, list: string[]) {
  savePreference(key, list.join(' '))
  listeners.forEach((listener) => listener())
}
