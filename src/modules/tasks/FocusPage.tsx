import { useLiveQuery } from 'dexie-react-hooks'
import { X } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { useToday } from '../../shared/dates.ts'
import { reason, suggestions } from './suggest.ts'
import { TaskMeta } from './TaskMeta.tsx'
import './tasks.css'
import { listTasks, updateTask } from './tasks.ts'
import { useTaskActions } from './useTaskActions.ts'

/** Modo foco: só uma tarefa na tela. Sem id no endereço, o app sugere qual. */
export function Component() {
  const { id } = useParams()
  const tasks = useLiveQuery(listTasks)
  const today = useToday()
  const { key } = useLocation()
  const navigate = useNavigate()
  const { save, error, undoBar, complete } = useTaskActions()
  const [skipped, setSkipped] = useState<string[]>([])

  const options = tasks && (id ? tasks.filter((task) => task.id === id && task.status === 'todo') : suggestions(tasks, today))
  // Depois da última, volta para a primeira.
  const task = options?.find((option) => !skipped.includes(option.id)) ?? options?.[0]

  function another() {
    const seen = [...skipped, task!.id]
    setSkipped(seen.length >= options!.length ? [] : seen)
  }

  return (
    <main className="on-cover min-h-dvh">
      <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-5 pt-4 pb-28">
        <button
          type="button"
          // Aberta direto pelo endereço, não há para onde voltar.
          onClick={() => (key === 'default' ? navigate('/', { replace: true }) : navigate(-1))}
          className="button button-quiet -ml-3 self-start"
        >
          <X size={20} aria-hidden />
          Sair do foco
        </button>
        <p role="alert" className="font-semibold text-danger not-empty:mt-4">
          {error}
        </p>
        {tasks && !task && (
          <div className="my-auto">
            <h1 className="text-4xl leading-none font-extrabold tracking-[-0.03em] md:text-5xl">{id ? 'Tarefa concluída' : 'Nada para fazer agora'}</h1>
            <p className="mt-3 text-lg text-muted">{id ? 'Bom trabalho.' : 'Todas as suas tarefas estão feitas.'}</p>
          </div>
        )}
        {task && (
          <div className="my-auto py-8">
            {!id && <p className="text-lg text-muted">{reason(task, today, skipped.length === 0)}</p>}
            <h1 className="mt-3 text-[clamp(2.25rem,9vw,4rem)] leading-[1.02] font-extrabold tracking-[-0.03em] text-balance wrap-anywhere">{task.title}</h1>
            <div className="mt-4 -ml-1.5">
              <TaskMeta task={task} today={today} />
            </div>
            {task.description && <p className="mt-6 max-w-prose text-lg whitespace-pre-wrap wrap-anywhere">{task.description}</p>}
            {task.subtasks.length > 0 && (
              <ul aria-label="Subtarefas" className="mt-5 grid gap-1">
                {task.subtasks.map((part, i) => (
                  <li key={part.id}>
                    <label className="flex min-h-11 items-center gap-3 wrap-anywhere">
                      <input
                        type="checkbox"
                        className="sheet-check shrink-0"
                        checked={part.done}
                        onChange={() =>
                          save(updateTask(task.id, { subtasks: task.subtasks.with(i, { ...part, done: !part.done }) }))
                        }
                      />
                      {part.title}
                    </label>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap gap-2">
              <button type="button" onClick={() => complete(task.id)} className="button button-primary min-h-13 px-8 text-lg">
                Concluir
              </button>
              {!id && options!.length > 1 && (
                <button type="button" onClick={another} className="button min-h-13 px-6 text-lg">
                  Outra
                </button>
              )}
            </div>
          </div>
        )}
        {undoBar}
      </div>
    </main>
  )
}
