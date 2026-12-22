import { useCallback, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'

export const TASK_PARAM = 'tarefa'

/** Abre a tarefa pelo endereço, para o botão Voltar do celular fechar a janela. */
export function useOpenTask() {
  const [params, setParams] = useSearchParams()
  const open = useRef((_id: string) => {})
  useEffect(() => {
    open.current = (id) => {
      const next = new URLSearchParams(params)
      next.set(TASK_PARAM, id)
      setParams(next, { state: { openedHere: true } })
    }
  })
  // Sempre a mesma função: as linhas da lista não se refazem, e ainda assim usam a visão atual.
  return useCallback((id: string) => open.current(id), [])
}
