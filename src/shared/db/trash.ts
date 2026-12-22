import { db, recordTables, type BaseRecord, type Item, type List, type Task } from './db.ts'
import { kinds } from './kinds.ts'

const DAY = 24 * 60 * 60 * 1000
export const TRASH_DAYS = 30
const tables = recordTables.map((name) => db.table<BaseRecord, string>(name))

/** Leva junto os filhos (as provas de uma matéria, por exemplo), menos os que já estavam na lixeira. */
export async function moveToTrash(id: string) {
  const now = new Date().toISOString()
  await db.transaction('rw', tables, async () => {
    await change(id, { deletedAt: now, updatedAt: now })
    let parents = [id]
    while (parents.length > 0) {
      const items = await db.items.where('parentId').anyOf(parents).filter((item) => !item.deletedAt).primaryKeys()
      const tasks = await db.tasks.where('projectId').anyOf(parents).filter((task) => !task.deletedAt).primaryKeys()
      const changes = { deletedAt: now, updatedAt: now, deletedWith: id }
      await db.items.bulkUpdate(items.map((key) => ({ key, changes })))
      await db.tasks.bulkUpdate(tasks.map((key) => ({ key, changes })))
      parents = items
    }
  })
}

/** Traz de volta o item e o que foi junto com ele. */
export async function restoreFromTrash(id: string) {
  const changes = { deletedAt: null, deletedWith: null, updatedAt: new Date().toISOString() }
  await db.transaction('rw', tables, async () => {
    await change(id, changes)
    for (const table of tables) {
      const together = await table.orderBy('deletedAt').filter((item) => item.deletedWith === id).primaryKeys()
      await table.bulkUpdate(together.map((key) => ({ key, changes })))
    }
  })
}

/** O id é único no app inteiro: só uma das tabelas tem o item. */
async function change(id: string, changes: Partial<BaseRecord>) {
  for (const table of tables) if (await table.update(id, changes)) return
  throw new Error('Item não encontrado')
}

/** Nome e tipo de qualquer registro, para mostrar na tela. */
export function describe(record: Task | List | Item) {
  if ('kind' in record) {
    const { label, title } = kinds[record.kind]
    return { kind: label, title: (title as (item: Item) => string)(record) || label }
  }
  return 'title' in record ? { kind: 'Tarefa', title: record.title } : { kind: 'Lista', title: record.name }
}

/** O que foi junto com um item pai não aparece: volta com ele. */
export async function listTrash() {
  // Quem não foi excluído tem `deletedAt` nulo e fica fora deste índice.
  const all = (await Promise.all(tables.map((table) => table.orderBy('deletedAt').toArray()))).flat() as (Task | List | Item)[]
  const together = new Map<string, number>()
  for (const { deletedWith } of all) if (deletedWith) together.set(deletedWith, (together.get(deletedWith) ?? 0) + 1)
  return all
    .filter((record) => !record.deletedWith)
    .map((record) => ({ id: record.id, ...describe(record), deletedAt: record.deletedAt!, together: together.get(record.id) ?? 0 }))
    .toSorted((a, b) => (a.deletedAt < b.deletedAt ? 1 : -1))
}

/** Apaga de vez o que passou do prazo. Roda quando o app abre. */
export async function purgeTrash() {
  const limit = new Date(Date.now() - TRASH_DAYS * DAY).toISOString()
  await db.transaction('rw', [...tables, db.tombstones, db.files, db.snapshots], async () => {
    for (const table of tables) {
      const expired = await table.where('deletedAt').belowOrEqual(limit).toArray()
      await db.tombstones.bulkPut(expired.map(({ id, deletedAt }) => ({ id, deletedAt: deletedAt! })))
      await table.bulkDelete(expired.map(({ id }) => id))
    }
    // Um anexo só sai quando nem o app nem as cópias internas apontam mais para ele.
    const files = await db.files.toCollection().primaryKeys()
    if (files.length === 0) return
    const kept = new Set(await db.items.where('kind').equals('file').primaryKeys())
    await db.snapshots.each(({ data }) => data.items?.forEach((item) => kept.add(item.id)))
    await db.files.bulkDelete(files.filter((id) => !kept.has(id)))
  })
}

export function daysLeft(deletedAt: string) {
  return Math.max(0, Math.ceil((Date.parse(deletedAt) + TRASH_DAYS * DAY - Date.now()) / DAY))
}
