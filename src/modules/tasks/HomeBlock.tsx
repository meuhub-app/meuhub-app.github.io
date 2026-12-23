import { useLiveQuery } from 'dexie-react-hooks'
import { Star } from '../../shared/icons.tsx'
import { Link } from 'react-router'
import type { Task } from '../../shared/db/db.ts'
import { shortDay, useToday } from '../../shared/dates.ts'
import { DayLine } from './DayLine.tsx'
import { EmptyLine } from './EmptyLine.tsx'
import { TaskDialog } from './TaskDialog.tsx'
import { TaskRow } from './TaskRow.tsx'
import { listTasks, setDayPriority } from './tasks.ts'
import { useOpenTask } from './useOpenTask.ts'
import { useTaskActions } from './useTaskActions.ts'
import { WeekStrip } from './WeekStrip.tsx'
import { byUrgency, filterTasks, nextDays, type ViewId } from './views.ts'

const SHOWN = 5
const SHOWN_TODAY = 20
const CHOICES = 50

/** A parte de Tarefas na tela Início: a semana, o que atrasou, a linha do dia e o que vem depois. */
export default function HomeBlock() {
  const tasks = useLiveQuery(listTasks)
  const today = useToday()
  const openTask = useOpenTask()
  const { save, error, undoBar, toggle, trash } = useTaskActions()
  if (!tasks) return null

  if (tasks.length === 0) {
    return (
      <>
        <WeekStrip tasks={tasks} today={today} />
        <h2 className="heading mt-8">Seu dia está livre</h2>
        <EmptyLine>Anote a primeira coisa que você não quer esquecer</EmptyLine>
      </>
    )
  }

  const row = (task: Task, when?: string) => (
    <TaskRow key={task.id} task={task} today={today} when={when} onToggle={toggle} onOpen={openTask} onTrash={trash} />
  )
  const priority = tasks.find((task) => task.priorityDay === today)
  // A prioridade do dia fica sempre na linha de hoje: não se repete nas outras partes.
  const others = tasks.filter((task) => task !== priority)
  const late = filterTasks(others, 'atrasadas', today)
  const day = [...(priority ? [priority] : []), ...filterTasks(others, 'hoje', today)]
  const next = nextDays(others, today, 7)
  const choices = others.filter((task) => task.status === 'todo').toSorted(byUrgency)

  return (
    <>
      <p role="alert" className="font-semibold text-danger not-empty:mb-4">
        {error}
      </p>
      <WeekStrip tasks={tasks} today={today} />

      <div className="mt-5 grid gap-x-12 gap-y-7 md:mt-8 lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)] lg:grid-rows-[auto_1fr]">
        {late.length > 0 && (
          <section aria-label="Atrasadas" className="late rounded-3xl bg-danger-soft px-4 py-1.5 lg:col-start-2">
            <ul className="tasks">{late.slice(0, SHOWN).map((task) => row(task))}</ul>
            <SeeAll view="atrasadas" title="Atrasadas" amount={late.length} shown={SHOWN} />
          </section>
        )}

        <section aria-label="Hoje" className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="heading">Hoje</h2>
            {(choices.length > 0 || priority) && (
              <span className="relative -mr-3 text-muted">
                <Star size={18} aria-hidden fill={priority ? 'currentColor' : 'none'} className="pointer-events-none absolute top-3.25 left-3" />
                <select
                  aria-label={priority ? 'Trocar a prioridade do dia' : 'Escolher a prioridade do dia'}
                  value=""
                  onChange={(event) => save(setDayPriority(event.target.value === 'none' ? null : event.target.value, today))}
                  className="button button-quiet w-49 pl-9 text-sm"
                >
                  <option value="" disabled>
                    {priority ? 'Trocar prioridade' : 'Prioridade do dia'}
                  </option>
                  {priority && <option value="none">Nenhuma</option>}
                  {/* shortcut: só as 50 mais urgentes; se fizer falta, trocar pela busca da Fase 2b. */}
                  {choices.slice(0, CHOICES).map(({ id, title }) => (
                    <option key={id} value={id}>
                      {title}
                    </option>
                  ))}
                </select>
              </span>
            )}
          </div>
          {day.length > 0 ? <DayLine tasks={day.slice(0, SHOWN_TODAY)} today={today} row={row} /> : <p className="text-muted">Nada para hoje.</p>}
          <SeeAll view="hoje" title="Hoje" amount={day.length} shown={SHOWN_TODAY} />
        </section>

        <section aria-label="Próximos 7 dias" className="lg:col-start-2">
          <h2 className="heading mb-2">Depois</h2>
          {next.length > 0 ? (
            <ul className="tasks">{next.slice(0, SHOWN).map((task) => row(task, shortDay(task.dueDate!, today)))}</ul>
          ) : (
            <p className="text-muted">Nada marcado para os próximos 7 dias.</p>
          )}
          <SeeAll view="proximos" title="Depois" amount={next.length} shown={SHOWN} />
        </section>
      </div>
      {/* No celular, o botão fixo não pode cobrir a última tarefa. */}
      <div className="h-14 md:hidden" />

      <TaskDialog onTrash={trash} />
      {undoBar}
    </>
  )
}

function SeeAll({ view, title, amount, shown }: { view: ViewId; title: string; amount: number; shown: number }) {
  if (amount <= shown) return null
  return (
    <Link to={`/tarefas?visao=${view}`} aria-label={`Ver todas: ${title}`} className="button button-quiet -ml-3 text-accent">
      Ver todas ({amount.toLocaleString('pt-BR')})
    </Link>
  )
}
