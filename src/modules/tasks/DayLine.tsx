import type { ReactNode } from 'react'
import { useClock } from '../../shared/dates.ts'
import type { Task } from '../../shared/db/db.ts'
import { splitDay } from './views.ts'

interface DayLineProps {
  tasks: Task[]
  today: string
  /** `when`: a hora, para a coluna ao lado da cápsula. Sem ela, não há coluna. */
  row: (task: Task, when?: string) => ReactNode
}

/** As tarefas de hoje em uma linha do tempo, com um traço no momento atual. */
export function DayLine({ tasks, today, row }: DayLineProps) {
  const now = useClock('HH:mm')
  const [past, next] = splitDay(tasks, today, now)
  const timed = tasks.some((task) => task.dueDate === today && task.dueTime)
  const rowWithTime = (task: Task) => row(task, timed ? ((task.dueDate === today && task.dueTime) || '') : undefined)

  return (
    <ul className="tasks day-line" data-timed={timed}>
      {past.map(rowWithTime)}
      {timed && (
        <li className="task now">
          <span className="sr-only">Agora: </span>
          <time className="task-when">{now}</time>
          <hr aria-hidden />
        </li>
      )}
      {next.map(rowWithTime)}
    </ul>
  )
}
