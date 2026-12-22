import { getDay, parseISO } from 'date-fns'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { formatDay, plusDays, useToday } from '../../shared/dates.ts'
import { shortWeekday } from './repeat.ts'
import { listTasks } from './tasks.ts'

const MAX_DOTS = 3

/** Na capa do Início: os próximos 7 dias, com um ponto por tarefa, e o botão que sugere uma. */
export default function HomeTop() {
  const tasks = useLiveQuery(listTasks)
  const today = useToday()
  const open = tasks?.filter((task) => task.status === 'todo') ?? []

  return (
    <div className="mt-6 lg:mt-0 lg:flex lg:flex-1 lg:items-end lg:justify-between lg:gap-10">
      <ul aria-label="Tarefas nos próximos 7 dias" className="grid grid-cols-7 lg:w-96">
        {[1, 2, 3, 4, 5, 6, 7].map((distance) => {
          const day = plusDays(today, distance)
          const amount = open.filter(({ dueDate }) => dueDate === day).length
          return (
            <li key={day}>
              <span className="sr-only">
                {formatDay(day, today)}: {amount || 'nenhuma'}
              </span>
              <span aria-hidden className="grid justify-items-center">
                <span className="text-sm text-muted">{shortWeekday(getDay(parseISO(day))).replace('.', '')}</span>
                <span className="text-xl leading-tight font-bold">{Number(day.slice(8))}</span>
                <span className="mt-1.5 flex h-1.5 gap-1">
                  {Array.from({ length: Math.min(amount, MAX_DOTS) }, (_, i) => (
                    <span key={i} className="size-1.5 rounded-full bg-fill" />
                  ))}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
      {open.length > 0 && (
        <Link to="/tarefas/foco" className="button button-primary mt-5 min-h-12 w-full text-lg sm:w-auto lg:mt-0">
          O que faço agora?
        </Link>
      )}
    </div>
  )
}
