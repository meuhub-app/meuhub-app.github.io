import { Trash2 } from 'lucide-react'
import { memo, type ReactNode } from 'react'
import type { Task } from '../../shared/db/db.ts'
import { TaskMeta } from './TaskMeta.tsx'

interface TaskRowProps {
  task: Task
  today: string
  onToggle: (id: string, done: boolean) => void
  onOpen: (id: string) => void
  onTrash: (id: string) => void
  /** Botões extras, embaixo do título. Só podem depender da tarefa e do dia. */
  children?: ReactNode
}

// A lista é relida a cada letra salva. Só refaz a linha da tarefa que mudou.
export const TaskRow = memo(
  TaskRowContent,
  (old, next) => old.task.id === next.task.id && old.task.updatedAt === next.task.updatedAt && old.today === next.today,
)

function TaskRowContent({ task, today, onToggle, onOpen, onTrash, children }: TaskRowProps) {
  const done = task.status === 'done'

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
      <div className="grid min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onOpen(task.id)}
          className="py-3 pr-2 pl-2 text-left wrap-anywhere -outline-offset-3!"
        >
          <span className="marker" data-done={done}>
            {task.title}
          </span>
          <TaskMeta task={task} today={today} />
        </button>
        {children}
      </div>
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
