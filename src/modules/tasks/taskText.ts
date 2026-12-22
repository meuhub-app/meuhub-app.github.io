import type { Task } from '../../shared/db/db.ts'
import { formatDay } from '../../shared/dates.ts'

/** A tarefa em texto simples, para mandar em uma conversa. */
export function taskText({ title, dueDate, dueTime, subtasks, description }: Task, today: string) {
  const due = dueDate && `Prazo: ${formatDay(dueDate, today)}${dueTime ? `, ${dueTime}` : ''}`
  const parts = subtasks.map((part) => `${part.done ? '✅' : '⬜'} ${part.title}`).join('\n')
  return [title, due, parts, description.trim()].filter(Boolean).join('\n')
}
