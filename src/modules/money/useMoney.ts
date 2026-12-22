import { useEffect } from 'react'
import { useItems } from '../../shared/db/items.ts'
import { launchDue } from './money.ts'

/** Os lançamentos, com as contas vencidas já lançadas. */
export function useTransactions(today: string) {
  useEffect(() => {
    // Se falhar, tenta de novo na próxima vez que a tela abrir: nada se perde.
    launchDue(today).catch(console.error)
  }, [today])
  return useItems('transaction')
}
