import { db, newRecord, type Task } from '../../shared/db/db.ts'

export function listTasks() {
  return db.tasks
    .orderBy('createdAt')
    .reverse()
    .filter((task) => !task.deletedAt)
    .toArray()
}

export async function createTask(title: string) {
  await db.tasks.add({ ...newRecord(), title: validTitle(title), status: 'todo', completedAt: null })
}

export async function renameTask(id: string, title: string) {
  await change(id, { title: validTitle(title) })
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
