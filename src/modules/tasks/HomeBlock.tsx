import { useLiveQuery } from 'dexie-react-hooks'
import { Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Task } from '../../shared/db/db.ts'
import { useToday } from '../../shared/dates.ts'
import { TaskDialog } from './TaskDialog.tsx'
import { TaskRow } from './TaskRow.tsx'
import './tasks.css'
import { listTasks, setDayPriority } from './tasks.ts'
import { useOpenTask } from './useOpenTask.ts'
import { useTaskActions } from './useTaskActions.ts'
import { byUrgency, filterTasks, nextDays, type ViewId } from './views.ts'

const SHOWN = 5
const CHOICES = 50

/** A parte de Tarefas na tela Início. */
export default function HomeBlock() {
  const tasks = useLiveQuery(listTasks)
  const today = useToday()
  const openTask = useOpenTask()
  const { save, error, undoBar, toggle, trash } = useTaskActions()
  if (!tasks) return null

  if (tasks.length === 0) {
    return (
      <div className="mt-8">
        <h2 className="text-lg font-semibold">Seu dia está vazio</h2>
        <p className="mt-2 mb-4 text-muted">Anote a primeira coisa que você não quer esquecer.</p>
        <Link to="/tarefas/nova" className="button button-primary">
          Adicionar tarefa
        </Link>
      </div>
    )
  }

  const row = (task: Task) => (
    <TaskRow key={task.id} task={task} today={today} onToggle={toggle} onOpen={openTask} onTrash={trash} />
  )
  const late = filterTasks(tasks, 'atrasadas', today)
  const priority = tasks.find((task) => task.priorityDay === today)
  const choices = tasks.filter((task) => task.status === 'todo' && task !== priority).toSorted(byUrgency)

  return (
    <>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>

      {tasks.some((task) => task.status === 'todo') && (
        <Link to="/tarefas/foco" className="button button-primary mt-5">
          O que faço agora?
        </Link>
      )}

      <section aria-labelledby="day-priority" className="mt-6 rounded-lg border border-control bg-surface p-4">
        <h2 id="day-priority" className="flex items-center gap-2 text-lg font-semibold">
          <Star size={20} aria-hidden className="text-accent" fill={priority ? 'currentColor' : 'none'} />
          Prioridade do dia
        </h2>
        {priority && <ul className="sheet -mx-4 mt-2 border-t border-line">{row(priority)}</ul>}
        {(choices.length > 0 || priority) && (
          <select
            aria-label={priority ? 'Trocar a prioridade do dia' : 'Escolher a prioridade do dia'}
            value=""
            onChange={(event) => save(setDayPriority(event.target.value === 'none' ? null : event.target.value, today))}
            className="field mt-3"
          >
            <option value="" disabled>
              {priority ? 'Trocar' : 'Escolha a tarefa mais importante de hoje'}
            </option>
            {priority && <option value="none">Nenhuma</option>}
            {/* shortcut: só as 50 mais urgentes; se fizer falta, trocar pela busca da Fase 2b. */}
            {choices.slice(0, CHOICES).map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        )}
      </section>

      {late.length > 0 && <Section title="Atrasadas" tasks={late} view="atrasadas" row={row} />}
      <Section title="Hoje" tasks={filterTasks(tasks, 'hoje', today)} view="hoje" row={row} empty="Nada para hoje." />
      <Section
        title="Próximos 7 dias"
        tasks={nextDays(tasks, today, 7)}
        view="proximos"
        row={row}
        empty="Nada marcado para os próximos 7 dias."
      />

      <TaskDialog onTrash={trash} />
      {undoBar}
    </>
  )
}

interface SectionProps {
  title: string
  tasks: Task[]
  view: ViewId
  row: (task: Task) => ReactNode
  empty?: string
}

function Section({ title, tasks, view, row, empty }: SectionProps) {
  return (
    <section aria-label={title} className="mt-8">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {tasks.length > SHOWN && (
          <Link to={`/tarefas?visao=${view}`} aria-label={`Ver todas: ${title}`} className="button button-quiet -mr-3">
            Ver todas ({tasks.length})
          </Link>
        )}
      </div>
      {tasks.length > 0 ? (
        <ul className="sheet mt-1 -mx-5 border-t border-line md:mx-0">{tasks.slice(0, SHOWN).map(row)}</ul>
      ) : (
        <p className="mt-1 text-muted">{empty}</p>
      )}
    </section>
  )
}
