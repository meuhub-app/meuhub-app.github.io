import { useLiveQuery } from 'dexie-react-hooks'
import { Trash2 } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { db, type Task } from '../../shared/db/db.ts'
import { useSave } from '../../shared/useSave.ts'
import { updateTask, type TaskChanges } from './tasks.ts'
import { TASK_PARAM } from './useOpenTask.ts'

export function TaskDialog({ onTrash }: { onTrash: (id: string) => void }) {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const id = params.get(TASK_PARAM)
  // Lê do banco, e não da lista: ela pode estar atrasada em relação ao que acabou de ser salvo.
  const task = useLiveQuery(async () => (id ? db.tasks.get(id) : undefined), [id])
  if (!task || task.id !== id || task.deletedAt) return null

  function close() {
    if (state?.openedHere) return navigate(-1)
    const next = new URLSearchParams(params)
    next.delete(TASK_PARAM)
    setParams(next, { replace: true })
  }

  return <TaskForm key={task.id} task={task} onClosed={close} onTrash={() => onTrash(task.id)} />
}

interface TaskFormProps {
  task: Task
  onClosed: () => void
  onTrash: () => void
}

/** Salva a cada mudança: não existe botão "Salvar". */
function TaskForm({ task, onClosed, onTrash }: TaskFormProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const lastSave = useRef(Promise.resolve(true))
  const [save, error] = useSave()
  // Cópia do que está na tela. Depois de aberta, a janela não é mudada por fora.
  const [title, setTitle] = useState(task.title)
  const [original] = useState(task.title)
  const [description, setDescription] = useState(task.description)
  const [dueDate, setDueDate] = useState(task.dueDate ?? '')
  const [dueTime, setDueTime] = useState(task.dueTime ?? '')
  const [priority, setPriority] = useState(task.priority ?? '')
  const [tags, setTags] = useState(task.tags.join(' '))

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    // Fechar antes de sair da tela devolve o foco para a tarefa que abriu a janela.
    return () => element?.close()
  }, [])

  function change(changes: TaskChanges) {
    lastSave.current = save(updateTask(task.id, changes))
  }

  async function close() {
    // Se não salvou, a janela continua aberta com o texto digitado.
    if (await lastSave.current) dialog.current?.close()
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Editar tarefa"
      className="dialog"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClose={(event) => !event.currentTarget.open && onClosed()}
      onMouseDown={(event) => event.target === event.currentTarget && close()}
    >
      <div className="grid gap-5 p-5">
        <Field label="Título">
          {(id) => (
            <textarea
              id={id}
              rows={1}
              // No celular, abrir o teclado já de cara esconderia os outros campos.
              autoFocus={matchMedia('(pointer: fine)').matches}
              value={title}
              onChange={(event) => {
                const text = event.target.value.replaceAll('\n', ' ')
                setTitle(text)
                // Título vazio não vale: se ficar assim, volta o que estava antes de editar.
                change({ title: text.trim() ? text : original })
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
                event.preventDefault()
                close()
              }}
              className="field field-sizing-content resize-none py-2.5 text-lg font-semibold"
            />
          )}
        </Field>
        <Field label="Descrição">
          {(id) => (
            <textarea
              id={id}
              rows={3}
              value={description}
              onChange={(event) => {
                setDescription(event.target.value)
                change({ description: event.target.value })
              }}
              className="field field-sizing-content min-h-24 resize-none py-2.5"
            />
          )}
        </Field>
        <div>
          <div className="grid grid-cols-[3fr_2fr] gap-3">
            <Field label="Prazo">
              {(id) => (
                <input
                  id={id}
                  type="date"
                  max="9999-12-31"
                  value={dueDate}
                  onChange={(event) => {
                    setDueDate(event.target.value)
                    if (!event.target.value) setDueTime('')
                    change({ dueDate: event.target.value || null })
                  }}
                  className="field"
                />
              )}
            </Field>
            <Field label="Hora">
              {(id) => (
                <input
                  id={id}
                  type="time"
                  value={dueTime}
                  disabled={!dueDate}
                  aria-describedby={`${id}-hint`}
                  onChange={(event) => {
                    setDueTime(event.target.value)
                    change({ dueTime: event.target.value || null })
                  }}
                  className="field"
                />
              )}
            </Field>
          </div>
          <p className="mt-1.5 text-sm text-muted">
            {dueDate ? 'A hora aparece na tarefa, mas o app ainda não toca alarme.' : 'Escolha um prazo para poder pôr a hora.'}
          </p>
        </div>
        <Field label="Prioridade">
          {(id) => (
            <select
              id={id}
              value={priority}
              onChange={(event) => {
                const value = event.target.value as NonNullable<Task['priority']> | ''
                setPriority(value)
                change({ priority: value || null })
              }}
              className="field"
            >
              <option value="">Sem prioridade</option>
              <option value="high">Alta</option>
              <option value="medium">Média</option>
              <option value="low">Baixa</option>
            </select>
          )}
        </Field>
        <Field label="Etiquetas" hint="Separe com espaço. Exemplo: escola química">
          {(id) => (
            <input
              id={id}
              value={tags}
              autoComplete="off"
              autoCapitalize="none"
              aria-describedby={`${id}-hint`}
              onChange={(event) => {
                setTags(event.target.value)
                change({ tags: [event.target.value] })
              }}
              className="field"
            />
          )}
        </Field>
      </div>
      <div className="sticky bottom-0 border-t border-line bg-surface p-3">
        <p role="alert" className="font-semibold text-danger not-empty:mb-3">
          {error}
        </p>
        <div className="flex justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              // Fecha antes: senão "Desfazer" abriria a janela de novo.
              dialog.current?.close()
              onTrash()
            }}
            className="button button-quiet"
          >
            <Trash2 size={20} aria-hidden />
            Excluir
          </button>
          <button type="button" onClick={close} className="button button-primary">
            Pronto
          </button>
        </div>
      </div>
    </dialog>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId()
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children(id)}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
