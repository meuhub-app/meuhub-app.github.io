import { useLiveQuery } from 'dexie-react-hooks'
import { X } from '../../shared/icons.tsx'
import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { useToday } from '../../shared/dates.ts'
import { taskColor } from './color.ts'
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
    // A tela inteira fica da cor da tarefa. Verde é sempre "feito".
    <main className={`min-h-dvh ${tasks ? `on-bright ${task ? taskColor(task) : 'bg-done'}` : ''}`}>
      <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-5 pt-4 pb-44">
        <button
          type="button"
          // Aberta direto pelo endereço, não há para onde voltar.
          onClick={() => (key === 'default' ? navigate('/', { replace: true }) : navigate(-1))}
          className="button self-start pr-5 pl-3.5"
        >
          <X size={20} aria-hidden />
          Sair do foco
        </button>
        <p role="alert" className="font-semibold text-danger not-empty:mt-4">
          {error}
        </p>
        {tasks && !task && (
          <div className="my-auto">
            <h1 className="text-[clamp(2.25rem,9vw,4rem)] leading-[1.02] font-extrabold tracking-[-0.045em] text-balance">{id ? 'Tarefa concluída' : 'Nada para fazer agora'}</h1>
            <p className="mt-4 text-lg font-medium">{id ? 'Bom trabalho.' : 'Todas as suas tarefas estão feitas.'}</p>
          </div>
        )}
        {task && (
          <div className="my-auto py-8">
            {!id && <p className="text-lg font-medium">{reason(task, today, skipped.length === 0)}</p>}
            <h1 className="mt-3 text-[clamp(2.25rem,9vw,4rem)] leading-[1.02] font-extrabold tracking-[-0.045em] text-balance wrap-anywhere">{task.title}</h1>
            <div className="mt-4 font-medium">
              <TaskMeta task={task} today={today} />
            </div>
            {task.description && <p className="mt-6 max-w-prose text-lg whitespace-pre-wrap wrap-anywhere">{task.description}</p>}
            {task.subtasks.length > 0 && (
              <ul aria-label="Subtarefas" className="mt-6 grid gap-1 text-lg font-medium">
                {task.subtasks.map((part, i) => (
                  <li key={part.id}>
                    <label className="flex min-h-11 items-center gap-3 wrap-anywhere">
                      <input
                        type="checkbox"
                        className="check"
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
              <button type="button" onClick={() => complete(task.id)} className="button button-primary button-large px-9">
                Concluir
              </button>
              {!id && options!.length > 1 && (
                <button type="button" onClick={another} className="button button-large">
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
