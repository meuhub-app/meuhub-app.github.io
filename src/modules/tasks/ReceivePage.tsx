import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { savePreference } from '../../shared/preference.ts'
import { RECEIVED, splitMessage } from './received.ts'

/** Texto vindo de outro app ou da extensão. Vira um rascunho: nada é salvo sem a pessoa confirmar. */
export function Component() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const text = params.get('texto') ?? ''

  useEffect(() => {
    const { phrase, description } = splitMessage(text)
    savePreference(RECEIVED, phrase)
    savePreference(`${RECEIVED}-edits`, JSON.stringify(description ? { description } : {}))
    // Troca o endereço, para a mensagem não ficar no histórico do navegador.
    navigate(phrase ? '/tarefas/nova?recebido=sim' : '/tarefas/nova', { replace: true })
  }, [text, navigate])

  return null
}
