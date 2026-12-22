import { useSearchParams } from 'react-router'
import type { Fields, Kind } from './db/items.ts'

/** Abre as janelas pelo endereço, para o botão Voltar do celular fechar e a busca poder abrir. */
export function useDialogs() {
  const [params, setParams] = useSearchParams()
  function go(changes: Record<string, string>, initial?: object) {
    const next = new URLSearchParams(params)
    for (const [name, value] of Object.entries(changes)) next.set(name, value)
    setParams(next, { state: { openedHere: true, initial } })
  }
  return {
    open: (id: string) => go({ abrir: id }),
    create: <K extends Kind>(kind: K, initial?: Partial<Fields[K]> & { parentId?: string | null; tags?: string[] }) => go({ novo: kind }, initial),
  }
}
