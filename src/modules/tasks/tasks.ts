import { getDay, parseISO } from 'date-fns'
import { db, newTask, type Repeat, type Task } from '../../shared/db/db.ts'
import { dayOf, formatDay } from '../../shared/dates.ts'
import { nextOccurrence } from './nextOccurrence.ts'

export function listTasks() {
  return db.tasks
    .orderBy('createdAt')
    .reverse()
    .filter((task) => !task.deletedAt)
    .toArray()
}

export async function createTask(title: string, fields: TaskChanges = {}) {
  const task = newTask(validTitle(title), cleanFields(fields))
  await db.tasks.add(task)
  return task
}

export interface Undoable {
  text: string
  undo: () => Promise<unknown>
}

export type TaskChanges = Partial<Pick<Task, 'title' | 'description' | 'dueDate' | 'dueTime' | 'priority' | 'tags' | 'listId' | 'subtasks' | 'repeat' | 'favorite'>>

export async function updateTask(id: string, changes: TaskChanges) {
  const clean = cleanFields(changes)
  if (clean.dueDate && clean.repeat === undefined) {
    const task = await db.tasks.get(id)
    if (task?.repeat) clean.repeat = moveRepeat(task.repeat, clean.dueDate)
  }
  await change(id, clean)
}

function cleanFields<T extends TaskChanges>(changes: T): T {
  const clean = { ...changes }
  if (clean.title !== undefined) clean.title = validTitle(clean.title)
  // Hora e repetição não existem sem prazo.
  if (clean.dueDate === null) Object.assign(clean, { dueTime: null, repeat: null })
  if (clean.tags) clean.tags = cleanTags(clean.tags)
  if (clean.subtasks) {
    clean.subtasks = clean.subtasks.map((part) => ({ ...part, title: part.title.trim() })).filter((part) => part.title)
  }
  return clean
}

/** O prazo novo dá o ritmo. Quem repetia só no dia da semana do prazo acompanha a mudança. */
export function moveRepeat(repeat: Repeat, dueDate: string): Repeat {
  const [only, ...others] = repeat.weekdays
  const follows = others.length === 0 && only === getDay(parseISO(repeat.anchor))
  return { ...repeat, anchor: dueDate, weekdays: follows ? [getDay(parseISO(dueDate))] : repeat.weekdays }
}

/** Etiqueta é uma palavra só, sem #. Maiúsculas não criam outra etiqueta. */
function cleanTags(tags: string[]) {
  const words = tags.flatMap((tag) => tag.split(/[\s,#]+/)).filter(Boolean)
  return [...new Map(words.toReversed().map((word) => [word.toLocaleLowerCase('pt-BR'), word])).values()].toReversed()
}

/** Quando concluir muda mais do que a própria tarefa, devolve o aviso e como desfazer. */
export async function setTaskDone(id: string, done: boolean): Promise<Undoable | undefined> {
  if (!done) return reopen(id)
  const before = await db.tasks.get(id)
  if (!before) throw new Error('Tarefa não encontrada')
  if (before.status === 'done') return
  const now = new Date().toISOString()
  const today = dayOf(now)
  const { subtasks, repeat } = before
  const open = subtasks.filter((part) => !part.done).length
  const seriesId = repeat ? (before.seriesId ?? id) : before.seriesId
  // Calculada antes: a transação não pode esperar outra coisa que não seja o banco.
  const next = repeat && { ...(await nextOccurrence(before, repeat, today)), createdAt: now, updatedAt: now }

  await db.transaction('rw', db.tasks, db.tombstones, async () => {
    await change(id, {
      status: 'done',
      completedAt: now,
      seriesId,
      ...(open && { subtasks: subtasks.map((part) => ({ ...part, done: true })) }),
    })
    if (!next || (await openInSeries(next.seriesId!)).length > 0) return
    await db.tasks.put(next)
    await db.tombstones.delete(next.id)
  })

  if (!next && !open) return
  return {
    text: next
      ? `Concluída. A próxima é ${formatDay(next.dueDate!, today)}.`
      : open === 1
        ? 'Tarefa e 1 subtarefa concluídas'
        : `Tarefa e ${open} subtarefas concluídas`,
    undo: () => reopen(id, { subtasks }),
  }
}

/** Só uma por dia: escolher outra tira a anterior. */
export async function setDayPriority(id: string | null, today: string) {
  await db.transaction('rw', db.tasks, async () => {
    const chosen = await db.tasks.filter((task) => task.priorityDay === today && task.id !== id).toArray()
    for (const task of chosen) await change(task.id, { priorityDay: null })
    if (id) await change(id, { priorityDay: today })
  })
}

function openInSeries(seriesId: string) {
  return db.tasks
    .where('seriesId')
    .equals(seriesId)
    .filter((task) => task.status === 'todo' && !task.deletedAt)
    .toArray()
}

/** Tira também a próxima cópia que a conclusão criou, se ninguém mexeu nela. */
async function reopen(id: string, changes: Partial<Task> = {}): Promise<undefined> {
  await db.transaction('rw', db.tasks, db.tombstones, async () => {
    const task = await db.tasks.get(id)
    if (task?.seriesId) {
      const created = (await openInSeries(task.seriesId)).filter(
        (next) => next.createdAt === task.completedAt && next.updatedAt === next.createdAt,
      )
      const deletedAt = new Date().toISOString()
      await db.tasks.bulkDelete(created.map((next) => next.id))
      await db.tombstones.bulkPut(created.map((next) => ({ id: next.id, deletedAt })))
    }
    await change(id, { status: 'todo', completedAt: null, ...changes })
  })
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
