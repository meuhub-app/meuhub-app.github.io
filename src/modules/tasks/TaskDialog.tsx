import { useLiveQuery } from 'dexie-react-hooks'
import { Trash2 } from '../../shared/icons.tsx'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { dayOf } from '../../shared/dates.ts'
import { db, type List, type Task } from '../../shared/db/db.ts'
import { useItems, type Item } from '../../shared/db/items.ts'
import { Favorite } from '../../shared/Favorite.tsx'
import { Field } from '../../shared/Field.tsx'
import { Parts } from '../../shared/Parts.tsx'
import { Share } from '../../shared/Share.tsx'
import { useSave } from '../../shared/useSave.ts'
import { taskColor } from './color.ts'
import { listLists } from './lists.ts'
import { ListOptions, PriorityOptions } from './options.tsx'
import { moveRepeat } from '../../shared/repeat.ts'
import { RepeatFields } from '../../shared/RepeatFields.tsx'
import { updateTask, type TaskChanges } from './tasks.ts'
import { taskText } from './taskText.ts'
import { TASK_PARAM } from './useOpenTask.ts'

export function TaskDialog({ onTrash }: { onTrash: (id: string) => void }) {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const id = params.get(TASK_PARAM)
  // Lê do banco, e não da lista: ela pode estar atrasada em relação ao que acabou de ser salvo.
  const task = useLiveQuery(async () => (id ? db.tasks.get(id) : undefined), [id])
  const lists = useLiveQuery(listLists)
  const projects = useItems('project')
  if (!task || !lists || !projects || task.id !== id || task.deletedAt) return null

  function close() {
    if (state?.openedHere) return navigate(-1)
    const next = new URLSearchParams(params)
    next.delete(TASK_PARAM)
    setParams(next, { replace: true })
  }

  return <TaskForm key={task.id} task={task} lists={lists} projects={projects} onClosed={close} onTrash={() => onTrash(task.id)} />
}

interface TaskFormProps {
  task: Task
  lists: List[]
  projects: Item<'project'>[]
  onClosed: () => void
  onTrash: () => void
}

/** Salva a cada mudança: não existe botão "Salvar". */
function TaskForm({ task, lists, projects, onClosed, onTrash }: TaskFormProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const lastSave = useRef(Promise.resolve(true))
  const trashing = useRef(false)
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
  const [projectId, setProjectId] = useState(projects.some(({ id }) => id === task.projectId) ? task.projectId! : '')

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
      onClose={(event) => {
        if (event.currentTarget.open) return
        onClosed()
        // Só agora, com a janela já fora do endereço: senão "Desfazer" abriria ela de novo.
        if (trashing.current) onTrash()
      }}
      onMouseDown={(event) => event.target === event.currentTarget && close()}
    >
      <div className={`on-bright flex items-end gap-2 p-5 pt-6 md:px-7 ${taskColor({ ...task, listId: listId || null })}`}>
        <div className="min-w-0 flex-1">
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
                className="field field-title field-sizing-content max-h-[30dvh] resize-none bg-transparent text-2xl font-extrabold tracking-[-0.035em]"
              />
            )}
          </Field>
        </div>
        <Favorite on={task.favorite} onChange={(favorite) => change({ favorite })} />
      </div>
      <div className="grid min-h-0 gap-6 overflow-y-auto p-5 md:p-7">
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
              className="field field-sizing-content min-h-24 resize-none py-3"
            />
          )}
        </Field>
        <Parts label="Subtarefas" noun="subtarefa" initial={task.subtasks} onChange={(subtasks) => change({ subtasks })} />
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
        {repeat && <p className="-mt-3 text-sm text-muted">Ao concluir, o app cria só a próxima.</p>}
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
              <PriorityOptions />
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
                <ListOptions lists={lists} />
              </select>
            )}
          </Field>
        )}
        {projects.length > 0 && (
          <Field label="Projeto">
            {(id) => (
              <select
                id={id}
                value={projectId}
                onChange={(event) => {
                  setProjectId(event.target.value)
                  // Entra pela primeira coluna do quadro.
                  change({ projectId: event.target.value || null, column: null })
                }}
                className="field"
              >
                <option value="">Nenhum</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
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
        <Share label="Enviar esta tarefa" text={() => taskText(task, dayOf())} />
      </div>
      <div className="border-t border-line p-3.5 md:px-7">
        <p role="alert" className="font-semibold text-danger not-empty:mb-3">
          {error}
        </p>
        <div className="flex justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              trashing.current = true
              dialog.current?.close()
            }}
            className="button button-quiet"
          >
            <Trash2 size={20} aria-hidden />
            Excluir
          </button>
          {task.status === 'todo' && (
            <Link to={`/tarefas/foco/${task.id}`} replace className="button button-quiet ml-auto">
              Focar
            </Link>
          )}
          <button type="button" onClick={close} className="button button-primary">
            Pronto
          </button>
        </div>
      </div>
    </dialog>
  )
}
