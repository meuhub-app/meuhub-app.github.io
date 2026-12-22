import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useMatch, useNavigate } from 'react-router'
import type { Task } from '../../shared/db/db.ts'
import { moveToTrash, restoreFromTrash } from '../../shared/db/trash.ts'
import { readStored, savePreference } from '../../shared/preference.ts'
import { useSave, type Save } from '../../shared/useSave.ts'
import { useToday } from '../../shared/dates.ts'
import { TaskDialog } from './TaskDialog.tsx'
import { TaskRow } from './TaskRow.tsx'
import './tasks.css'
import { createTask, listTasks } from './tasks.ts'
import { useOpenTask } from './useOpenTask.ts'

const DRAFT = 'task-draft'

export function Component() {
  const tasks = useLiveQuery(listTasks)
  const adding = useMatch('/tarefas/nova')
  const [save, error] = useSave()
  const [trashedId, setTrashedId] = useState<string>()
  const today = useToday()
  const openTask = useOpenTask()

  async function trash(id: string) {
    if (await save(moveToTrash(id))) setTrashedId(id)
  }

  async function undo(id: string) {
    if (await save(restoreFromTrash(id))) setTrashedId(undefined)
  }

  return (
    <>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] leading-tight font-bold">Tarefas</h1>
          <p className="mt-1 min-h-6 text-muted">{tasks && summary(tasks)}</p>
        </div>
        {!adding && (
          <Link to="/tarefas/nova" className="button button-primary max-md:hidden">
            Adicionar tarefa
          </Link>
        )}
      </div>

      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>

      {adding && <NewTask save={save} />}

      {!tasks ? (
        <div role="status" aria-label="Abrindo suas tarefas" className="mt-8 grid gap-4">
          <div className="h-4 w-4/5 rounded bg-raised" />
          <div className="h-4 w-3/5 rounded bg-raised" />
        </div>
      ) : tasks.length > 0 ? (
        <ul className="sheet mt-5 -mx-5 md:mx-0">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} today={today} save={save} onOpen={openTask} onTrash={trash} />
          ))}
        </ul>
      ) : (
        !adding && (
          <div className="mt-8 border-t border-control pt-5">
            <h2 className="text-lg font-semibold">Nenhuma tarefa ainda</h2>
            <p className="mt-2 mb-4 text-muted">Anote a primeira coisa que você não quer esquecer.</p>
            <Link to="/tarefas/nova" className="button button-primary">
              Adicionar tarefa
            </Link>
          </div>
        )
      )}

      <TaskDialog onTrash={trash} />

      <div role="status">
        {trashedId && (
          <UndoBar key={trashedId} onUndo={() => undo(trashedId)} onTimeout={() => setTrashedId(undefined)} />
        )}
      </div>
    </>
  )
}

/** Some sozinha, mas a tarefa continua na Lixeira. */
function UndoBar({ onUndo, onTimeout }: { onUndo: () => void; onTimeout: () => void }) {
  const timeout = useRef(onTimeout)
  useEffect(() => {
    const timer = setTimeout(() => timeout.current(), 10_000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="fixed inset-x-3 bottom-21 flex items-center justify-between gap-3 rounded-lg bg-ink p-1 pl-4 text-page md:right-6 md:bottom-6 md:left-auto md:w-80">
      Tarefa na lixeira
      <button
        type="button"
        autoFocus
        onClick={onUndo}
        className="min-h-11 rounded-lg px-4 font-semibold underline underline-offset-3 -outline-offset-3! outline-page!"
      >
        Desfazer
      </button>
    </div>
  )
}

function summary(tasks: Task[]) {
  if (tasks.length === 0) return ''
  const left = tasks.filter((task) => task.status === 'todo').length
  if (left === 0) return 'Tudo feito'
  return left === 1 ? 'Falta 1' : `Faltam ${left}`
}

function NewTask({ save }: { save: Save }) {
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  // O texto fica guardado a cada letra, para não se perder se o app fechar.
  const [title, setTitle] = useState(() => readStored(DRAFT) ?? '')
  const [empty, setEmpty] = useState(false)

  function type(text: string) {
    setTitle(text)
    setEmpty(false)
    savePreference(DRAFT, text)
  }

  function close() {
    type('')
    navigate('/tarefas', { replace: true })
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) {
      setEmpty(true)
      input.current?.focus()
    } else if (await save(createTask(title))) {
      close()
    }
  }

  return (
    <form onSubmit={submit} className="mt-6">
      <label htmlFor="new-task" className="font-semibold">
        Nova tarefa
      </label>
      <input
        id="new-task"
        ref={input}
        autoFocus
        autoComplete="off"
        enterKeyHint="done"
        value={title}
        onChange={(event) => type(event.target.value)}
        aria-invalid={empty}
        aria-describedby="new-task-error"
        className="field mt-1.5"
      />
      <p id="new-task-error" role="alert" className="text-danger not-empty:mt-1.5">
        {empty && 'Escreva um título para salvar.'}
      </p>
      <div className="mt-3 flex gap-2">
        <button type="submit" className="button button-primary">
          Adicionar
        </button>
        <button type="button" onClick={close} className="button">
          Cancelar
        </button>
      </div>
    </form>
  )
}
