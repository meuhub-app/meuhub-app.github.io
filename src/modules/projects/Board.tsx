import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type FormEvent } from 'react'
import { formatDay } from '../../shared/dates.ts'
import type { Task } from '../../shared/db/db.ts'
import { parsePhrase } from '../../shared/phrase.ts'
import { useSave } from '../../shared/useSave.ts'
import { useUndo } from '../../shared/useUndo.tsx'
import { createTask, listTasks, TaskDialog, useOpenTask } from '../tasks/public.ts'
import { columnOf, moveTask, type Project } from './projects.ts'

/** Quadro do projeto. As tarefas são as mesmas da tela Tarefas. */
export function Board({ project, today }: { project: Project; today: string }) {
  const tasks = useLiveQuery(listTasks)?.filter(({ projectId }) => projectId === project.id)
  const [phrase, setPhrase] = useState('')
  const [dragged, setDragged] = useState<Task>()
  const [over, setOver] = useState('')
  const [save, error] = useSave()
  const { undoBar, offerUndo, trash } = useUndo(save)
  const openTask = useOpenTask()
  if (!tasks) return null
  const { columns } = project

  async function add(event: FormEvent) {
    event.preventDefault()
    if (!phrase.trim()) return
    const { title, ...fields } = parsePhrase(phrase, today)
    if (await save(createTask(title, { ...fields, projectId: project.id }))) setPhrase('')
  }

  function move(task: Task, columnId: string) {
    if (columnOf(task, columns) !== columnId) save(moveTask(task, columnId, columns).then(offerUndo))
  }

  return (
    <>
      <form onSubmit={add} className="mt-5 flex max-w-2xl gap-2">
        <input value={phrase} onChange={({ target }) => setPhrase(target.value)} autoComplete="off" enterKeyHint="done" placeholder="Nova tarefa. Exemplo: criar o mapa sexta" aria-label="Nova tarefa do projeto" className="field min-w-0 flex-1 bg-surface" />
        <button type="submit" disabled={!phrase.trim()} className="button button-primary">
          Criar
        </button>
      </form>
      <p role="alert" className="font-semibold text-danger not-empty:mt-3">
        {error}
      </p>
      {/* No celular, uma coluna embaixo da outra. No PC, lado a lado. */}
      <div className="mt-5 grid items-start gap-3 md:auto-cols-[minmax(13rem,1fr)] md:grid-flow-col md:overflow-x-auto md:pb-2">
        {columns.map(({ id, name }) => {
          const list = tasks.filter((task) => columnOf(task, columns) === id)
          return (
            <section
              key={id}
              aria-label={name}
              onDragOver={(event) => {
                if (!dragged) return
                event.preventDefault()
                setOver(id)
              }}
              onDrop={(event) => {
                event.preventDefault()
                if (dragged) move(dragged, id)
                setDragged(undefined)
                setOver('')
              }}
              className={`rounded-[1.5rem] p-3 ${over === id && dragged ? 'bg-soft' : 'bg-raised'}`}
            >
              <h2 className="flex items-center justify-between gap-2 px-1.5 font-bold">
                <span className="wrap-anywhere">{name}</span>
                <span className="text-sm font-semibold text-muted">{list.length}</span>
              </h2>
              {list.length > 0 && (
                <ul className="mt-2 grid gap-2">
                  {list.map((task) => (
                    <li
                      key={task.id}
                      draggable
                      onDragStart={() => setDragged(task)}
                      onDragEnd={() => {
                        setDragged(undefined)
                        setOver('')
                      }}
                      className="rounded-2xl bg-surface p-2 md:cursor-grab"
                    >
                      <button type="button" onClick={() => openTask(task.id)} className="flex min-h-11 w-full flex-col justify-center rounded-xl px-1.5 text-left">
                        <span className={`leading-snug font-semibold wrap-anywhere ${task.status === 'done' ? 'text-muted line-through' : ''}`}>{task.title}</span>
                        {task.dueDate && task.status === 'todo' && <span className={`text-sm ${task.dueDate < today ? 'font-semibold text-danger' : 'text-muted'}`}>{formatDay(task.dueDate, today)}</span>}
                      </button>
                      <select value={id} onChange={({ target }) => move(task, target.value)} aria-label={`Coluna de: ${task.title}`} className="field mt-1 min-h-11 text-sm">
                        {columns.map((column) => (
                          <option key={column.id} value={column.id}>
                            {column.name}
                          </option>
                        ))}
                      </select>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>
      <TaskDialog onTrash={(id) => trash(id, 'Tarefa na lixeira')} />
      {undoBar}
    </>
  )
}
