import { Flag, ListChecks, Repeat2, Star } from '../../shared/icons.tsx'
import type { Task } from '../../shared/db/db.ts'
import { repeatText } from '../../shared/repeat.ts'
import { dueText } from './views.ts'

const priorities = { high: 'Alta', medium: 'Média', low: 'Baixa' }

/** Prazo, repetição, prioridade, subtarefas e etiquetas, em uma linha. Não ocupa espaço se não houver nada. */
export function TaskMeta({ task, today, when }: { task: Task; today: string; when?: string }) {
  const due = dueText(task, today, when)
  const late = task.status === 'todo' && task.dueDate !== null && task.dueDate < today
  const now = task.status === 'todo' && task.dueDate === today
  return (
    <span className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-sm text-muted empty:hidden">
      {task.priorityDay === today && (
        <span className="inline-flex items-center gap-1 font-semibold">
          <Star size={14} aria-hidden fill="currentColor" />
          Prioridade do dia
        </span>
      )}
      {due && <span className={late ? 'font-semibold text-danger' : now ? 'font-semibold text-accent' : ''}>{due}</span>}
      {task.repeat && (
        <span className="inline-flex items-center gap-1">
          <Repeat2 size={14} aria-hidden />
          {repeatText(task.repeat)}
        </span>
      )}
      {task.priority && (
        <span className="inline-flex items-center gap-1">
          <Flag size={14} aria-hidden fill={task.priority === 'high' ? 'currentColor' : 'none'} />
          <span className="sr-only">Prioridade</span> {priorities[task.priority]}
        </span>
      )}
      {task.subtasks.length > 0 && (
        <span className="inline-flex items-center gap-1">
          <ListChecks size={14} aria-hidden />
          {task.subtasks.filter((part) => part.done).length} de {task.subtasks.length}
          <span className="sr-only">subtarefas</span>
        </span>
      )}
      {task.tags.map((tag) => (
        <span key={tag}>#{tag}</span>
      ))}
    </span>
  )
}
