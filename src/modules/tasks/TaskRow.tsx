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
    <li className="group flex min-h-14 border-b border-line">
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
          className="px-2 py-3 text-left wrap-anywhere -outline-offset-3! @2xl:flex @2xl:items-baseline @2xl:justify-between @2xl:gap-6"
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
        // No celular, excluir fica dentro da tarefa. No PC, aparece ao passar o mouse ou com o Tab.
        className="grid w-12 shrink-0 place-items-center text-muted opacity-0 group-hover:opacity-100 hover:text-ink focus-visible:opacity-100 -outline-offset-3! max-md:hidden [@media(hover:none)]:opacity-100"
      >
        <Trash2 size={20} aria-hidden />
      </button>
    </li>
  )
}
