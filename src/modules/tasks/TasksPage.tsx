import { useLiveQuery } from 'dexie-react-hooks'
import { Trash2 } from 'lucide-react'
import { memo, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useMatch, useNavigate } from 'react-router'
import type { Task } from '../../shared/db/db.ts'
import { moveToTrash, restoreFromTrash } from '../../shared/db/trash.ts'
import { readStored, savePreference } from '../../shared/preference.ts'
import { useSave, type Save } from '../../shared/useSave.ts'
import './tasks.css'
import { createTask, listTasks, renameTask, setTaskDone } from './tasks.ts'

const DRAFT = 'task-draft'
const primaryButton = 'inline-flex min-h-11 items-center rounded-lg bg-fill px-5 font-semibold text-on-fill'
const field = 'w-full rounded-lg border border-control bg-surface px-3'

export function Component() {
  const tasks = useLiveQuery(listTasks)
  const adding = useMatch('/tarefas/nova')
  const [save, error] = useSave()
  const [trashedId, setTrashedId] = useState<string>()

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
          <Link to="/tarefas/nova" className={`${primaryButton} max-md:hidden`}>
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
            <TaskRow key={task.id} task={task} save={save} onTrash={() => trash(task.id)} />
          ))}
        </ul>
      ) : (
        !adding && (
          <div className="mt-8 border-t border-control pt-5">
            <h2 className="text-lg font-semibold">Nenhuma tarefa ainda</h2>
            <p className="mt-2 mb-4 text-muted">Anote a primeira coisa que você não quer esquecer.</p>
            <Link to="/tarefas/nova" className={primaryButton}>
              Adicionar tarefa
            </Link>
          </div>
        )
      )}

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
        className={`${field} mt-1.5 h-11 aria-invalid:border-2 aria-invalid:border-danger`}
      />
      <p id="new-task-error" role="alert" className="text-danger not-empty:mt-1.5">
        {empty && 'Escreva um título para salvar.'}
      </p>
      <div className="mt-3 flex gap-2">
        <button type="submit" className={primaryButton}>
          Adicionar
        </button>
        <button type="button" onClick={close} className="min-h-11 rounded-lg border border-control px-5 font-semibold">
          Cancelar
        </button>
      </div>
    </form>
  )
}

interface TaskRowProps {
  task: Task
  save: Save
  onTrash: () => void
}

// A lista é relida a cada letra salva. Só refaz a linha se mudou algo que ela mostra.
const TaskRow = memo(
  TaskRowContent,
  ({ task: old }, { task: next }) =>
    old.title === next.title && old.status === next.status && old.updatedAt === next.updatedAt,
)

function TaskRowContent({ task, save, onTrash }: TaskRowProps) {
  const [editing, setEditing] = useState(false)
  // Quem fecha a edição pelo teclado volta para a mesma tarefa.
  const [returnFocus, setReturnFocus] = useState(false)
  const [typed, setTyped] = useState({ title: '', at: '' })
  // Reler uma lista enorme demora. Até lá, vale o que acabou de ser digitado e salvo.
  const title = task.updatedAt < typed.at ? typed.title : task.title
  const done = task.status === 'done'

  return (
    <li className="flex min-h-14 border-b border-line">
      <label className="grid w-13 shrink-0 place-items-center">
        <input
          type="checkbox"
          className="sheet-check"
          checked={done}
          onChange={() => save(setTaskDone(task.id, !done))}
          aria-label={`Concluir: ${title}`}
        />
      </label>
      {editing ? (
        <TitleEditor
          id={task.id}
          initialTitle={title}
          save={save}
          onClose={(byKeyboard, savedTitle) => {
            if (savedTitle) setTyped({ title: savedTitle, at: new Date().toISOString() })
            setReturnFocus(byKeyboard)
            setEditing(false)
          }}
        />
      ) : (
        <button
          type="button"
          autoFocus={returnFocus}
          onClick={() => setEditing(true)}
          aria-label={`Editar: ${title}`}
          className="min-w-0 flex-1 py-3.5 pr-4 pl-2 text-left wrap-anywhere -outline-offset-3!"
        >
          <span className="marker" data-done={done}>
            {title}
          </span>
        </button>
      )}
      <button
        type="button"
        onClick={onTrash}
        aria-label={`Excluir: ${title}`}
        title="Excluir"
        className="grid w-12 shrink-0 place-items-center text-muted hover:text-ink -outline-offset-3!"
      >
        <Trash2 size={20} aria-hidden />
      </button>
    </li>
  )
}

interface TitleEditorProps {
  id: string
  initialTitle: string
  save: Save
  /** `savedTitle` vem vazio se nada foi digitado. */
  onClose: (byKeyboard: boolean, savedTitle: string) => void
}

/** Salva a cada letra. Enter, Esc ou tocar fora fecham a edição. */
function TitleEditor({ id, initialTitle, save, onClose }: TitleEditorProps) {
  const [title, setTitle] = useState(initialTitle)
  const original = useRef(initialTitle)
  const savedTitle = useRef('')
  const lastSave = useRef(Promise.resolve(true))

  function type(text: string) {
    setTitle(text)
    // Título vazio não vale: se ficar assim, volta o que estava antes de editar.
    savedTitle.current = text.trim() || original.current
    lastSave.current = save(renameTask(id, savedTitle.current))
  }

  async function close(byKeyboard: boolean) {
    // Se não salvou, a edição continua aberta com o texto digitado.
    if (await lastSave.current) onClose(byKeyboard, savedTitle.current)
  }

  return (
    <textarea
      autoFocus
      rows={1}
      value={title}
      onChange={(event) => type(event.target.value.replaceAll('\n', ' '))}
      onFocus={(event) => event.target.setSelectionRange(title.length, title.length)}
      onBlur={() => close(false)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === 'Escape') {
          event.preventDefault()
          close(true)
        }
      }}
      aria-label="Título da tarefa"
      className="field-sizing-content min-w-0 flex-1 resize-none bg-surface py-3.5 pr-4 pl-3.5 -outline-offset-3!"
    />
  )
}
