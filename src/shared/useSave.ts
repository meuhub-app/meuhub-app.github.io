import { useCallback, useRef, useState } from 'react'

export type Save = (action: Promise<unknown>) => Promise<boolean>

/** `save` espera a gravação e diz se deu certo. Se não deu, `error` explica o motivo. */
export function useSave(): [save: Save, error: string] {
  const [error, setError] = useState('')

  const save = useCallback(async (action: Promise<unknown>) => {
    try {
      await action
      setError('')
      return true
    } catch (reason) {
      setError(saveErrorMessage(reason))
      return false
    }
  }, [])

  return [save, error]
}

/** Ignora o segundo toque enquanto o primeiro ainda está salvando, para não gravar em dobro. */
export function useOnce() {
  const busy = useRef(false)
  return async (action: () => Promise<unknown>) => {
    if (busy.current) return
    busy.current = true
    try {
      await action()
    } finally {
      busy.current = false
    }
  }
}

function saveErrorMessage(error: unknown) {
  // O Dexie às vezes embrulha a falta de espaço em outro erro.
  const { name, inner } = error as { name?: string; inner?: { name?: string } }
  return name === 'QuotaExceededError' || inner?.name === 'QuotaExceededError'
    ? 'Falta espaço no aparelho, e a mudança não foi salva. Libere espaço e tente de novo.'
    : 'A mudança não foi salva. Tente de novo; se continuar, feche e abra o app.'
}
