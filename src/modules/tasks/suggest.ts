import type { Task } from '../../shared/db/db.ts'
import { formatDay } from '../../shared/dates.ts'
import { byPriority, byUrgency } from './views.ts'

/** Ordem do SPEC 7.1: atrasadas de maior prioridade, as de hoje, e depois o prazo mais próximo. */
export function suggestions(tasks: Task[], today: string) {
  const group = ({ dueDate }: Task) => (!dueDate ? 3 : dueDate < today ? 0 : dueDate === today ? 1 : 2)
  return tasks
    .filter((task) => task.status === 'todo')
    .toSorted((a, b) => {
      const first = group(a)
      return first - group(b) || (first < 2 ? byPriority(a, b) : 0) || byUrgency(a, b)
    })
}

/** `first`: é a primeira sugestão, e não uma pedida com "Outra". */
export function reason(task: Task, today: string, first: boolean) {
  const { dueDate, dueTime, priority } = task
  const high = priority === 'high' ? ' e tem prioridade alta' : ''
  const text = !dueDate
    ? `${first ? 'Nenhuma tarefa com prazo está esperando. Esta' : 'Esta'} não tem prazo${high}`
    : dueDate < today
      ? `Está atrasada desde ${formatDay(dueDate, today)}${high}`
      : dueDate === today
        ? `É para hoje${dueTime ? `, às ${dueTime}` : ''}${high}`
        : `${first ? 'Nada atrasado nem para hoje. O prazo mais perto' : 'O prazo desta'} é ${formatDay(dueDate, today)}`
  return text.endsWith('.') ? text : `${text}.`
}
