/** Opções de aparência. A primeira de cada lista é a padrão (igual ao index.css). */
export const appearance = {
  theme: ['dark', 'light', 'system'],
  accent: ['blue', 'green', 'orange'],
} as const
export type AppearanceName = keyof typeof appearance

export function applyAppearance(name: AppearanceName, value: string) {
  document.documentElement.dataset[name] = value
  savePreference(name, value)
  paintSystemBar()
}

/** No celular, a barra do sistema fica da cor da capa. */
export function paintSystemBar() {
  const cover = getComputedStyle(document.documentElement).getPropertyValue('--cover').trim()
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', cover)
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
