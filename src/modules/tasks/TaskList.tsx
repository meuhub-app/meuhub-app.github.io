import { useState, type ReactNode } from 'react'
import type { Task } from '../../shared/db/db.ts'

const PAGE = 100

interface TaskListProps {
  tasks: Task[]
  row: (task: Task) => ReactNode
}

/** Mostra 100 por vez: desenhar milhares de linhas de uma vez trava celulares simples. */
export function TaskList({ tasks, row }: TaskListProps) {
  const [limit, setLimit] = useState(PAGE)
  const hidden = tasks.length - limit
  return (
    <>
      <ul className="sheet mt-3 -mx-5 border-t border-line md:mx-0">{tasks.slice(0, limit).map(row)}</ul>
      {hidden > 0 && (
        <button type="button" onClick={() => setLimit(limit + PAGE)} className="button mt-5 w-full sm:w-auto">
          Mostrar mais {Math.min(PAGE, hidden)} de {hidden.toLocaleString('pt-BR')}
        </button>
      )}
    </>
  )
}
