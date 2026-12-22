import { newTask, type Repeat, type Task } from '../../shared/db/db.ts'
import { derivedId } from '../../shared/ids.ts'
import { nextDate } from '../../shared/repeat.ts'

/** A próxima cópia de uma tarefa que se repete. */
export async function nextOccurrence(task: Task, repeat: Repeat, today: string) {
  const { title, description, dueDate, dueTime, priority, listId, tags, favorite, projectId, column } = task
  const next = nextDate(repeat, dueDate && dueDate > today ? dueDate : today)
  const seriesId = task.seriesId ?? task.id
  return newTask(title, {
    id: await derivedId(`${seriesId} ${next}`),
    description,
    dueDate: next,
    dueTime,
    priority,
    listId,
    tags,
    favorite,
    projectId,
    column,
    subtasks: task.subtasks.map((part) => ({ ...part, done: false })),
    repeat,
    seriesId,
  })
}
