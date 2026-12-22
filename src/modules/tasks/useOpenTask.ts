import { useSearchParams } from 'react-router'

export const TASK_PARAM = 'tarefa'

/** Abre a tarefa pelo endereço, para o botão Voltar do celular fechar a janela. */
export function useOpenTask() {
  const [params, setParams] = useSearchParams()
  return (id: string) => {
    const next = new URLSearchParams(params)
    next.set(TASK_PARAM, id)
    setParams(next, { state: { openedHere: true } })
  }
}
