// Preferências de aparência ficam no localStorage, e não no banco, porque
// precisam ser lidas antes de a tela aparecer.
export function readPreference<T extends string>(key: string, options: readonly T[], fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    return options.find((option) => option === saved) ?? fallback
  } catch {
    return fallback
  }
}

export function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Armazenamento bloqueado ou cheio: a escolha vale só até fechar o app.
  }
}
