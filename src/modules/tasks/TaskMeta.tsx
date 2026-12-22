import { Flag, ListChecks, Repeat2 } from 'lucide-react'
import type { Task } from '../../shared/db/db.ts'
import { formatDay } from '../../shared/dates.ts'
import { repeatText } from './repeat.ts'

const priorities = { high: 'Alta', medium: 'Média', low: 'Baixa' }

/** Prazo, repetição, prioridade, subtarefas e etiquetas, em uma linha. Não ocupa espaço se não houver nada. */
export function TaskMeta({ task, today }: { task: Task; today: string }) {
  const late = task.status === 'todo' && task.dueDate !== null && task.dueDate < today
  const now = task.status === 'todo' && task.dueDate === today
  return (
    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 pl-1.5 text-sm font-normal text-muted empty:hidden @2xl:mt-0 @2xl:max-w-1/2 @2xl:shrink-0 @2xl:justify-end">
      {task.dueDate && (
        <span className={late ? 'font-semibold text-danger' : now ? 'font-semibold text-accent' : ''}>
          {late && 'Atrasada: '}
          {formatDay(task.dueDate, today)}
          {task.dueTime && `, ${task.dueTime}`}
        </span>
      )}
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
