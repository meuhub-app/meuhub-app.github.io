import { db, newRecord } from '../../shared/db/db.ts'

export async function listLists() {
  const lists = await db.lists.filter((list) => !list.deletedAt).toArray()
  return lists.toSorted((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
}

export async function createList(name: string) {
  const list = { ...newRecord(), name: validName(name) }
  await db.lists.add(list)
  return list.id
}

export async function renameList(id: string, name: string) {
  const found = await db.lists.update(id, { name: validName(name), updatedAt: new Date().toISOString() })
  if (!found) throw new Error('Lista não encontrada')
}

function validName(name: string) {
  const trimmed = name.trim()
  if (!trimmed) throw new Error('Nome vazio')
  return trimmed
}
