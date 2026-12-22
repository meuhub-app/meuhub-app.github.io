import { useLiveQuery } from 'dexie-react-hooks'
import { Plus, Trash2, X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { getDay, parseISO } from 'date-fns'
import { dayOf } from '../../shared/dates.ts'
import { db, type List, type Repeat, type Subtask, type Task } from '../../shared/db/db.ts'
import { useSave } from '../../shared/useSave.ts'
import { listLists } from './lists.ts'
import { MAX_EVERY, repeatText, shortWeekday } from './repeat.ts'
import { moveRepeat, updateTask, type TaskChanges } from './tasks.ts'
import { TASK_PARAM } from './useOpenTask.ts'

export function TaskDialog({ onTrash }: { onTrash: (id: string) => void }) {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const id = params.get(TASK_PARAM)
  // Lê do banco, e não da lista: ela pode estar atrasada em relação ao que acabou de ser salvo.
  const task = useLiveQuery(async () => (id ? db.tasks.get(id) : undefined), [id])
  const lists = useLiveQuery(listLists)
  if (!task || !lists || task.id !== id || task.deletedAt) return null

  function close() {
    if (state?.openedHere) return navigate(-1)
    const next = new URLSearchParams(params)
    next.delete(TASK_PARAM)
    setParams(next, { replace: true })
  }

  return <TaskForm key={task.id} task={task} lists={lists} onClosed={close} onTrash={() => onTrash(task.id)} />
}

interface TaskFormProps {
  task: Task
  lists: List[]
  onClosed: () => void
  onTrash: () => void
}

/** Salva a cada mudança: não existe botão "Salvar". */
function TaskForm({ task, lists, onClosed, onTrash }: TaskFormProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const lastSave = useRef(Promise.resolve(true))
  const [save, error] = useSave()
  // Cópia do que está na tela. Depois de aberta, a janela não é mudada por fora.
  const [title, setTitle] = useState(task.title)
  const [original] = useState(task.title)
  const [description, setDescription] = useState(task.description)
  const [dueDate, setDueDate] = useState(task.dueDate ?? '')
  const [dueTime, setDueTime] = useState(task.dueTime ?? '')
  const [repeat, setRepeat] = useState(task.repeat)
  const [priority, setPriority] = useState(task.priority ?? '')
  const [tags, setTags] = useState(task.tags.join(' '))
  const [listId, setListId] = useState(lists.some(({ id }) => id === task.listId) ? task.listId! : '')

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
        <Subtasks initial={task.subtasks} onChange={(subtasks) => change({ subtasks })} />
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
                    const day = event.target.value
                    setDueDate(day)
                    if (!day) setDueTime('')
                    if (repeat) setRepeat(day ? moveRepeat(repeat, day) : null)
                    change({ dueDate: day || null })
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
        <RepeatFields
          repeat={repeat}
          dueDate={dueDate}
          onChange={(next) => {
            setRepeat(next)
            // Repetir precisa de uma data para começar. Se já tem prazo, ele não muda.
            if (!next || dueDate) return change({ repeat: next })
            setDueDate(next.anchor)
            change({ repeat: next, dueDate: next.anchor })
          }}
        />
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
        {lists.length > 0 && (
          <Field label="Lista">
            {(id) => (
              <select
                id={id}
                value={listId}
                onChange={(event) => {
                  setListId(event.target.value)
                  change({ listId: event.target.value || null })
                }}
                className="field"
              >
                <option value="">Sem lista</option>
                {lists.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            )}
          </Field>
        )}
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

const unitNames = { day: 'dias', week: 'semanas', month: 'meses', year: 'anos' }

interface RepeatFieldsProps {
  repeat: Repeat | null
  dueDate: string
  onChange: (repeat: Repeat | null) => void
}

function RepeatFields({ repeat, dueDate, onChange }: RepeatFieldsProps) {
  const [every, setEvery] = useState(String(repeat?.every ?? 1))
  const anchor = dueDate || dayOf()

  function chooseUnit(unit: Repeat['unit'] | '') {
    const weekdays = unit === 'week' ? [getDay(parseISO(anchor))] : []
    setEvery('1')
    onChange(unit ? { unit, every: 1, weekdays, anchor } : null)
  }

  return (
    <div>
      <Field label="Repetir">
        {(id) => (
          <select
            id={id}
            value={repeat?.unit ?? ''}
            onChange={(event) => chooseUnit(event.target.value as Repeat['unit'] | '')}
            className="field"
          >
            <option value="">Não repetir</option>
            <option value="day">Por dia</option>
            <option value="week">Por semana</option>
            <option value="month">Por mês</option>
            <option value="year">Por ano</option>
          </select>
        )}
      </Field>
      {repeat && (
        <div className="mt-3 grid gap-3">
          <label className="flex items-center gap-2">
            A cada
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_EVERY}
              value={every}
              onChange={(event) => {
                setEvery(event.target.value)
                const amount = Number(event.target.value)
                if (Number.isInteger(amount) && amount >= 1 && amount <= MAX_EVERY) onChange({ ...repeat, every: amount })
              }}
              onBlur={() => setEvery(String(repeat.every))}
              className="field w-20 text-center"
            />
            {unitNames[repeat.unit]}
          </label>
          {repeat.unit === 'week' && (
            <fieldset>
              <legend className="sr-only">Dias da semana</legend>
              <div className="grid grid-cols-7 gap-0.5">
                {[0, 1, 2, 3, 4, 5, 6].map((day) => {
                  const on = repeat.weekdays.includes(day)
                  const weekdays = on ? repeat.weekdays.filter((other) => other !== day) : [...repeat.weekdays, day]
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={on}
                      // Pelo menos um dia precisa ficar marcado.
                      onClick={() => weekdays.length > 0 && onChange({ ...repeat, weekdays })}
                      className="toggle"
                    >
                      {shortWeekday(day)}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          )}
          <p className="text-sm text-muted">{repeatText(repeat)}. Ao concluir, o app cria só a próxima.</p>
        </div>
      )}
    </div>
  )
}

/** A subtarefa nova já nasce como uma linha, para cada letra ser salva como nos outros campos. */
function Subtasks({ initial, onChange }: { initial: Subtask[]; onChange: (subtasks: Subtask[]) => void }) {
  const [parts, setParts] = useState(initial)
  const [focused, setFocused] = useState('')

  function update(next: Subtask[]) {
    setParts(next)
    onChange(next)
  }

  function add(position: number) {
    const part = { id: crypto.randomUUID(), title: '', done: false }
    setFocused(part.id)
    setParts(parts.toSpliced(position, 0, part))
  }

  return (
    <fieldset>
      <legend className="font-semibold">Subtarefas</legend>
      {parts.length > 0 && (
        <ul className="mt-1.5 grid gap-1">
          {parts.map((part, i) => (
            <li key={part.id} className="flex items-center">
              <label className="grid size-11 shrink-0 place-items-center">
                <input
                  type="checkbox"
                  className="sheet-check"
                  checked={part.done}
                  onChange={() => update(parts.with(i, { ...part, done: !part.done }))}
                  aria-label={`Concluir: ${part.title || 'subtarefa sem título'}`}
                />
              </label>
              <input
                value={part.title}
                autoFocus={part.id === focused}
                autoComplete="off"
                enterKeyHint="next"
                onChange={(event) => update(parts.with(i, { ...part, title: event.target.value }))}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
                  event.preventDefault()
                  if (part.title.trim()) add(i + 1)
                }}
                aria-label={`Subtarefa ${i + 1}`}
                className="field"
              />
              <button
                type="button"
                onClick={() => update(parts.toSpliced(i, 1))}
                aria-label={`Tirar subtarefa: ${part.title || i + 1}`}
                title="Tirar"
                className="grid size-11 shrink-0 place-items-center text-muted hover:text-ink"
              >
                <X size={20} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => add(parts.length)} className="button button-quiet mt-1 -ml-3">
        <Plus size={20} aria-hidden />
        Adicionar subtarefa
      </button>
    </fieldset>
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
