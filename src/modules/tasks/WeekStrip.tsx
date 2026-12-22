import type { Task } from '../../shared/db/db.ts'
import { formatDay, plusDays, shortDay } from '../../shared/dates.ts'

const MAX_DOTS = 3

/** Hoje e os 6 dias seguintes, com um ponto por tarefa a fazer. */
export function WeekStrip({ tasks, today }: { tasks: Task[]; today: string }) {
  return (
    <ul aria-label="Tarefas da semana" className="flex justify-between md:rounded-3xl md:bg-surface md:px-6 md:py-3">
      {[0, 1, 2, 3, 4, 5, 6].map((distance) => {
        const day = plusDays(today, distance)
        const amount = tasks.filter(({ status, dueDate }) => status === 'todo' && dueDate === day).length
        const now = distance === 0
        return (
          <li key={day} className={`rounded-full py-2.5 ${now ? 'bg-fill text-on-bright' : ''}`}>
            <span className="sr-only">
              {formatDay(day, today)}: {amount || 'nenhuma'}
            </span>
            <span aria-hidden className="grid w-11 justify-items-center md:w-14">
              <span className={`text-sm font-medium ${now ? '' : 'text-muted'}`}>{shortDay(day, today)}</span>
              <span className="text-xl leading-tight font-bold tracking-tight">{Number(day.slice(8))}</span>
              <span className="mt-1.5 flex h-1.5 gap-1">
                {Array.from({ length: Math.min(amount, MAX_DOTS) }, (_, i) => (
                  <span key={i} className={`size-1.5 rounded-full ${now ? 'bg-on-bright' : 'bg-accent'}`} />
                ))}
              </span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
