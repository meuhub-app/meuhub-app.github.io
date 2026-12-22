import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { daysLeft, listTrash, restoreFromTrash, TRASH_DAYS } from '../shared/db/trash.ts'
import { Screen } from '../shared/Screen.tsx'
import { useSave } from '../shared/useSave.ts'

const relativeDay = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })

export function Component() {
  const items = useLiveQuery(listTrash)
  const [save, error] = useSave()
  const [restored, setRestored] = useState('')

  async function restore(id: string, title: string) {
    if (await save(restoreFromTrash(id))) setRestored(`“${title}” voltou para Tarefas.`)
  }

  return (
    <Screen title="Lixeira" text={`O que você exclui fica aqui por ${TRASH_DAYS} dias. Depois, é apagado de vez.`}>
      <p role="alert" className="font-semibold text-danger not-empty:mb-4">
        {error}
      </p>
      <p role="status" className="wrap-anywhere not-empty:mb-4">
        {restored}
      </p>
      {items?.length === 0 && <p className="card font-semibold">A lixeira está vazia</p>}
      {items && items.length > 0 && (
        <ul className="grid gap-2.5">
          {items.map(({ id, kind, title, deletedAt }) => (
            <li key={id} className="card flex min-h-16 items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold wrap-anywhere">{title}</p>
                <p className="text-sm text-muted">{kind}. Será apagada {relativeDay.format(daysLeft(deletedAt), 'day')}</p>
              </div>
              <button
                type="button"
                onClick={() => restore(id, title)}
                aria-label={`Restaurar: ${title}`}
                className="button shrink-0"
              >
                Restaurar
              </button>
            </li>
          ))}
        </ul>
      )}
    </Screen>
  )
}
