import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useMatch, useNavigate, useSearchParams } from 'react-router'
import type { List, Task } from '../../shared/db/db.ts'
import { useToday } from '../../shared/dates.ts'
import { TaskDialog } from './TaskDialog.tsx'
import { TaskList } from './TaskList.tsx'
import { TaskRow } from './TaskRow.tsx'
import './tasks.css'
import { listTasks } from './tasks.ts'
import { NewTask } from './NewTask.tsx'
import { useOpenTask } from './useOpenTask.ts'
import { useTaskActions } from './useTaskActions.ts'
import { listLists } from './lists.ts'
import { countOpen, filterTasks, views, type ViewId } from './views.ts'


export function Component() {
  const tasks = useLiveQuery(listTasks)
  const adding = useMatch('/tarefas/nova')
  const lists = useLiveQuery(listLists)
  const { save, error, undoBar, toggle, trash } = useTaskActions()
  const today = useToday()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const asked = params.get('visao') ?? ''
  const view = Object.hasOwn(views, asked) ? (asked as ViewId) : 'todas'
  // Lista que não existe mais (ou foi excluída) vale como nenhuma.
  const list = lists?.find(({ id }) => id === params.get('lista'))
  const inList = list ? tasks?.filter((task) => task.listId === list.id) : tasks
  const shown = inList && filterTasks(inList, view, today)
  const openTask = useOpenTask()

  function closeNewTask(created?: Task) {
    const next = new URLSearchParams(params)
    // A tarefa nova sempre aparece: se não cabe na visão ou na lista aberta, vai para Todas.
    if (created && filterTasks([created], view, today).length === 0) next.delete('visao')
    if (created && list && created.listId !== list.id) next.delete('lista')
    navigate({ pathname: '/tarefas', search: next.toString() }, { replace: true })
  }

  return (
    <>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] leading-tight font-bold">Tarefas</h1>
          <p className="mt-1 min-h-6 text-muted">{inList && summary(inList, today)}</p>
        </div>
        {!adding && (
          <Link to={{ pathname: '/tarefas/nova', search: params.toString() }} className="button button-primary max-md:hidden">
            Adicionar tarefa
          </Link>
        )}
      </div>

      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>

      {adding && lists && (
        <NewTask
          lists={lists}
          today={today}
          defaults={{ dueDate: view === 'hoje' ? today : null, listId: list?.id ?? null }}
          save={save}
          onClose={closeNewTask}
        />
      )}

      <ViewLinks current={view} tasks={inList ?? []} today={today} />
      <ListFilter lists={lists ?? []} current={list?.id ?? ''} />

      {!shown ? (
        <div role="status" aria-label="Abrindo suas tarefas" className="mt-8 grid gap-4">
          <div className="h-4 w-4/5 rounded bg-raised" />
          <div className="h-4 w-3/5 rounded bg-raised" />
        </div>
      ) : shown.length > 0 ? (
        <TaskList
          key={`${view} ${list?.id}`}
          tasks={shown}
          row={(task) => (
            <TaskRow key={task.id} task={task} today={today} onToggle={toggle} onOpen={openTask} onTrash={trash} />
          )}
        />
      ) : (
        !adding && (
          <div className="mt-8">
            <h2 className="mb-4 text-lg font-semibold">{views[view].empty}</h2>
            {view === 'todas' && <p className="-mt-2 mb-4 text-muted">Anote a primeira coisa que você não quer esquecer.</p>}
            <Link to={{ pathname: '/tarefas/nova', search: params.toString() }} className="button button-primary">
              Adicionar tarefa
            </Link>
          </div>
        )
      )}

      <TaskDialog onTrash={trash} />

      {undoBar}
    </>
  )
}

interface ViewLinksProps {
  current: ViewId
  tasks: Task[]
  today: string
}

function ViewLinks({ current, tasks, today }: ViewLinksProps) {
  const [params] = useSearchParams()
  return (
    <nav aria-label="Visões" className="chips mt-5">
      {(Object.keys(views) as ViewId[]).map((id) => {
        const count = id === 'hoje' || id === 'atrasadas' ? countOpen(tasks, id, today) : 0
        return (
          <Link
            key={id}
            to={`/tarefas?${new URLSearchParams({ ...Object.fromEntries(params), visao: id })}`}
            replace
            aria-current={id === current ? 'page' : undefined}
            className="chip"
          >
            {views[id].name}
            {count > 0 && <span className={id === 'atrasadas' ? 'font-bold text-danger' : 'font-bold'}>{count}</span>}
          </Link>
        )
      })}
    </nav>
  )
}

function ListFilter({ lists, current }: { lists: List[]; current: string }) {
  const [params, setParams] = useSearchParams()

  function choose(id: string) {
    const next = new URLSearchParams(params)
    if (id) next.set('lista', id)
    else next.delete('lista')
    setParams(next, { replace: true })
  }

  return (
    <div className="mt-2 -ml-3 flex flex-wrap gap-x-2 has-[select]:ml-0">
      {lists.length > 0 && (
        <select aria-label="Lista" value={current} onChange={(event) => choose(event.target.value)} className="field w-auto min-w-0">
          <option value="">Todas as listas</option>
          {lists.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      )}
      <Link to="/tarefas/listas" className="button button-quiet shrink-0">
        {lists.length > 0 ? 'Editar listas' : 'Criar listas'}
      </Link>
      <Link to="/tarefas/revisao" className="button button-quiet shrink-0">
        Revisão semanal
      </Link>
    </div>
  )
}

function summary(tasks: Task[], today: string) {
  if (tasks.length === 0) return ''
  const left = countOpen(tasks, 'todas', today)
  if (left === 0) return 'Tudo feito'
  return left === 1 ? 'Falta 1' : `Faltam ${left}`
}
