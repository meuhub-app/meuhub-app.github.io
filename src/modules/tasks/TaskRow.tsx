import { Trash2 } from '../../shared/icons.tsx'
import { memo, type ReactNode } from 'react'
import type { Task } from '../../shared/db/db.ts'
import { taskColor } from './color.ts'
import { TaskMeta } from './TaskMeta.tsx'
import './tasks.css'

interface TaskRowProps {
  task: Task
  today: string
  /** Hora ou dia, em uma coluna ao lado da cápsula. Sem ele, não há coluna. */
  when?: string
  onToggle: (id: string, done: boolean) => void
  onOpen: (id: string) => void
  onTrash: (id: string) => void
  /** Botões extras, embaixo do título. Só podem depender da tarefa e do dia. */
  children?: ReactNode
}

// A lista é relida a cada letra salva. Só refaz a linha da tarefa que mudou.
export const TaskRow = memo(
  TaskRowContent,
  (old, next) =>
    old.task.id === next.task.id &&
    old.task.updatedAt === next.task.updatedAt &&
    old.today === next.today &&
    old.when === next.when,
)

function TaskRowContent({ task, today, when, onToggle, onOpen, onTrash, children }: TaskRowProps) {
  const done = task.status === 'done'

  return (
    <li className={`task group ${task.priorityDay === today && !done ? 'task-tall' : ''}`}>
      {when !== undefined && <span className="task-when">{when}</span>}
      <input
        type="checkbox"
        className={`capsule ${taskColor(task)}`}
        checked={done}
        onChange={() => onToggle(task.id, !done)}
        aria-label={`Concluir: ${task.title}`}
      />
      <div className="min-w-0 flex-1">
        <button type="button" onClick={() => onOpen(task.id)} className="task-text">
          <span className={`text-[1.0625rem] leading-snug font-semibold tracking-[-0.015em] wrap-anywhere ${done ? 'text-muted line-through' : ''}`}>
            {task.title}
          </span>
          <TaskMeta task={task} today={today} when={when} />
        </button>
        {children}
      </div>
      <button
        type="button"
        onClick={() => onTrash(task.id)}
        aria-label={`Excluir: ${task.title}`}
        title="Excluir"
        // No celular, excluir fica dentro da tarefa. No PC, aparece ao passar o mouse ou com o Tab.
        className="grid size-11.5 shrink-0 place-items-center rounded-full text-muted opacity-0 group-hover:opacity-100 hover:bg-raised hover:text-ink focus-visible:opacity-100 max-md:hidden [@media(hover:none)]:opacity-100"
      >
        <Trash2 size={20} aria-hidden />
      </button>
    </li>
  )
}
