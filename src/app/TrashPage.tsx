import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { daysLeft, listTrash, restoreFromTrash, TRASH_DAYS } from '../shared/db/trash.ts'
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
    <>
      <h1 className="text-[1.75rem] leading-tight font-bold">Lixeira</h1>
      <p className="mt-1 text-muted">O que você exclui fica aqui por {TRASH_DAYS} dias. Depois, é apagado de vez.</p>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      <p role="status" className="wrap-anywhere not-empty:mt-4">
        {restored}
      </p>
      {items?.length === 0 && <p className="mt-8 border-t border-control pt-5 text-lg font-semibold">A lixeira está vazia</p>}
      {items && items.length > 0 && (
        <ul className="mt-5 border-t border-line">
          {items.map(({ id, kind, title, deletedAt }) => (
            <li key={id} className="flex min-h-16 items-center gap-3 border-b border-line py-2">
              <div className="min-w-0 flex-1">
                <p className="wrap-anywhere">{title}</p>
                <p className="text-sm text-muted">{kind}. Será apagada {relativeDay.format(daysLeft(deletedAt), 'day')}</p>
              </div>
              <button
                type="button"
                onClick={() => restore(id, title)}
                aria-label={`Restaurar: ${title}`}
                className="min-h-11 shrink-0 rounded-lg border border-control px-4 font-semibold"
              >
                Restaurar
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
