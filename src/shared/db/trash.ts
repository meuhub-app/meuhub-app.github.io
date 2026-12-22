import { db } from './db.ts'

const DAY = 24 * 60 * 60 * 1000
export const TRASH_DAYS = 30

export async function moveToTrash(id: string) {
  const now = new Date().toISOString()
  const found = await db.tasks.update(id, { deletedAt: now, updatedAt: now })
  if (!found) throw new Error('Tarefa não encontrada')
}

export async function restoreFromTrash(id: string) {
  const found = await db.tasks.update(id, { deletedAt: null, deletedWith: null, updatedAt: new Date().toISOString() })
  if (!found) throw new Error('Tarefa não encontrada')
}

export function listTrash() {
  // Quem não foi excluído tem `deletedAt` nulo e fica fora deste índice.
  return db.tasks.orderBy('deletedAt').reverse().toArray()
}

/** Apaga de vez o que passou do prazo. Roda quando o app abre. */
export async function purgeTrash() {
  const limit = new Date(Date.now() - TRASH_DAYS * DAY).toISOString()
  await db.transaction('rw', db.tasks, db.lists, db.tombstones, async () => {
    for (const table of [db.tasks, db.lists]) {
      const expired = await table.where('deletedAt').belowOrEqual(limit).toArray()
      await db.tombstones.bulkPut(expired.map(({ id, deletedAt }) => ({ id, deletedAt: deletedAt! })))
      await table.bulkDelete(expired.map(({ id }) => id))
    }
  })
}

export function daysLeft(deletedAt: string) {
  return Math.max(0, Math.ceil((Date.parse(deletedAt) + TRASH_DAYS * DAY - Date.now()) / DAY))
}
