import { db, type BaseRecord } from './db.ts'

const DAY = 24 * 60 * 60 * 1000
export const TRASH_DAYS = 30

export async function moveToTrash(id: string) {
  const now = new Date().toISOString()
  await change(id, { deletedAt: now, updatedAt: now })
}

export async function restoreFromTrash(id: string) {
  await change(id, { deletedAt: null, deletedWith: null, updatedAt: new Date().toISOString() })
}

/** O id é único no app inteiro: só uma das tabelas tem o item. */
async function change(id: string, changes: Partial<BaseRecord>) {
  if (await db.tasks.update(id, changes)) return
  if (await db.lists.update(id, changes)) return
  throw new Error('Item não encontrado')
}

export async function listTrash() {
  // Quem não foi excluído tem `deletedAt` nulo e fica fora deste índice.
  const tasks = await db.tasks.orderBy('deletedAt').toArray()
  const lists = await db.lists.orderBy('deletedAt').toArray()
  return [
    ...tasks.map(({ id, title, deletedAt }) => ({ id, kind: 'Tarefa', title, deletedAt: deletedAt! })),
    ...lists.map(({ id, name, deletedAt }) => ({ id, kind: 'Lista', title: name, deletedAt: deletedAt! })),
  ].toSorted((a, b) => (a.deletedAt < b.deletedAt ? 1 : -1))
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
