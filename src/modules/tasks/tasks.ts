import { db, newTask, type Task } from '../../shared/db/db.ts'

export function listTasks() {
  return db.tasks
    .orderBy('createdAt')
    .reverse()
    .filter((task) => !task.deletedAt)
    .toArray()
}

export async function createTask(title: string) {
  await db.tasks.add(newTask(validTitle(title)))
}

export type TaskChanges = Partial<Pick<Task, 'title' | 'description' | 'dueDate' | 'dueTime' | 'priority' | 'tags'>>

export async function updateTask(id: string, changes: TaskChanges) {
  const clean = { ...changes }
  if (clean.title !== undefined) clean.title = validTitle(clean.title)
  if (clean.dueDate === null) clean.dueTime = null
  if (clean.tags) clean.tags = cleanTags(clean.tags)
  await change(id, clean)
}

/** Etiqueta é uma palavra só, sem #. Maiúsculas não criam outra etiqueta. */
function cleanTags(tags: string[]) {
  const words = tags.flatMap((tag) => tag.split(/[\s,#]+/)).filter(Boolean)
  return [...new Map(words.toReversed().map((word) => [word.toLocaleLowerCase('pt-BR'), word])).values()].toReversed()
}

export async function setTaskDone(id: string, done: boolean) {
  await change(id, done ? { status: 'done', completedAt: new Date().toISOString() } : { status: 'todo', completedAt: null })
}

async function change(id: string, changes: Partial<Task>) {
  const found = await db.tasks.update(id, { ...changes, updatedAt: new Date().toISOString() })
  if (!found) throw new Error('Tarefa não encontrada')
}

function validTitle(title: string) {
  const trimmed = title.trim()
  if (!trimmed) throw new Error('Título vazio')
  return trimmed
}
