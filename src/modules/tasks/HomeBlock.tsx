import { useLiveQuery } from 'dexie-react-hooks'
import { Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { EmptySheet } from './EmptySheet.tsx'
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
      <>
        <h2 className="heading">Seu dia está em branco</h2>
        <EmptySheet>Anote a primeira coisa que você não quer esquecer</EmptySheet>
      </>
    )
  }

  const row = (task: Task) => (
    <TaskRow key={task.id} task={task} today={today} onToggle={toggle} onOpen={openTask} onTrash={trash} />
  )
  const priority = tasks.find((task) => task.priorityDay === today)
  // A prioridade do dia já aparece no alto: não se repete nas outras partes.
  const others = tasks.filter((task) => task !== priority)
  const late = filterTasks(others, 'atrasadas', today)
  const choices = others.filter((task) => task.status === 'todo').toSorted(byUrgency)

  return (
    <>
      <p role="alert" className="font-semibold text-danger not-empty:mb-4">
        {error}
      </p>

      <div className="grid gap-9 xl:grid-cols-[3fr_2fr] xl:gap-12">
        <div className="grid content-start gap-9">
          <section
            aria-labelledby="day-priority"
            className="grid grid-cols-[1fr_auto] items-center gap-x-2 rounded-2xl bg-surface p-4"
          >
            <h2 id="day-priority" className="heading flex min-h-11 items-center gap-2">
              <Star size={22} aria-hidden className="text-accent" fill={priority ? 'currentColor' : 'none'} />
              Prioridade do dia
            </h2>
            {(choices.length > 0 || priority) && (
              <select
                aria-label={priority ? 'Trocar a prioridade do dia' : 'Escolher a prioridade do dia'}
                value=""
                onChange={(event) => save(setDayPriority(event.target.value === 'none' ? null : event.target.value, today))}
                className={priority ? 'field w-23 border-transparent bg-raised px-2.5 font-semibold' : 'field col-span-2 mt-2'}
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
            {priority && (
              <ul className="sheet col-span-2 -mx-4 mt-2 -mb-4 border-t border-line text-lg font-semibold *:border-b-0">{row(priority)}</ul>
            )}
          </section>

          {late.length > 0 && <Section title="Atrasadas" tasks={late} view="atrasadas" row={row} />}
          <Section
            title="Hoje"
            tasks={filterTasks(others, 'hoje', today)}
            view="hoje"
            row={row}
            empty={priority?.dueDate === today ? 'Nada mais para hoje.' : 'Nada para hoje.'}
          />
        </div>
        <Section
          title="Próximos 7 dias"
          tasks={nextDays(others, today, 7)}
          view="proximos"
          row={row}
          empty="Nada marcado para os próximos 7 dias."
        />
      </div>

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
    <section aria-label={title}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="heading">{title}</h2>
        {tasks.length > SHOWN && (
          <Link to={`/tarefas?visao=${view}`} aria-label={`Ver todas: ${title}`} className="button button-quiet -mr-3">
            Ver todas ({tasks.length})
          </Link>
        )}
      </div>
      {tasks.length > 0 ? (
        <ul className="sheet mt-2 -mx-5 border-t border-line md:mx-0">{tasks.slice(0, SHOWN).map(row)}</ul>
      ) : (
        <p className="mt-1.5 text-muted">{empty}</p>
      )}
    </section>
  )
}
