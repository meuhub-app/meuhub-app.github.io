import { Flag, ListChecks, Repeat2, Trash2 } from 'lucide-react'
import { memo } from 'react'
import type { Task } from '../../shared/db/db.ts'
import { formatDay } from '../../shared/dates.ts'
import { repeatText } from './repeat.ts'

const priorities = { high: 'Alta', medium: 'Média', low: 'Baixa' }

interface TaskRowProps {
  task: Task
  today: string
  onToggle: (id: string, done: boolean) => void
  onOpen: (id: string) => void
  onTrash: (id: string) => void
}

// A lista é relida a cada letra salva. Só refaz a linha da tarefa que mudou.
export const TaskRow = memo(
  TaskRowContent,
  (old, next) => old.task.id === next.task.id && old.task.updatedAt === next.task.updatedAt && old.today === next.today,
)

function TaskRowContent({ task, today, onToggle, onOpen, onTrash }: TaskRowProps) {
  const done = task.status === 'done'
  const late = !done && task.dueDate !== null && task.dueDate < today

  return (
    <li className="flex min-h-14 border-b border-line">
      <label className="grid w-13 shrink-0 place-items-center">
        <input
          type="checkbox"
          className="sheet-check"
          checked={done}
          onChange={() => onToggle(task.id, !done)}
          aria-label={`Concluir: ${task.title}`}
        />
      </label>
      <button
        type="button"
        onClick={() => onOpen(task.id)}
        className="min-w-0 flex-1 py-3 pr-2 pl-2 text-left wrap-anywhere -outline-offset-3!"
      >
        <span className="marker" data-done={done}>
          {task.title}
        </span>
        <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 pl-1.5 text-sm text-muted empty:hidden">
          {task.dueDate && (
            <span className={late ? 'font-semibold text-danger' : ''}>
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
      </button>
      <button
        type="button"
        onClick={() => onTrash(task.id)}
        aria-label={`Excluir: ${task.title}`}
        title="Excluir"
        className="grid w-12 shrink-0 place-items-center text-muted hover:text-ink -outline-offset-3!"
      >
        <Trash2 size={20} aria-hidden />
      </button>
    </li>
  )
}
