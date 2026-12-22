import { useLiveQuery } from 'dexie-react-hooks'
import { db, newRecord, type BaseRecord, type Item } from './db.ts'
import type { Fields, Kind } from './schemas.ts'

export type { Fields, Item, Kind }
type Extra = Partial<Pick<BaseRecord, 'id' | 'tags' | 'favorite'> & { parentId: string | null }>

/** A conferência só é carregada na primeira gravação: abrir o app não precisa dela. */
async function loadCheck() {
  return (await import('./schemas.ts')).checkItem
}

export async function createItem<K extends Kind>(kind: K, values: Fields[K], extra: Extra = {}) {
  const [item] = await createItems(kind, [values], extra)
  return item
}

export async function createItems<K extends Kind>(kind: K, list: Fields[K][], extra: Extra = {}) {
  const check = await loadCheck()
  const items = list.map((values) => ({ ...newRecord(), parentId: null, ...extra, ...values, kind }) as unknown as Item<K>)
  items.forEach(check)
  await db.items.bulkAdd(items as unknown as Item[])
  return items
}

export async function updateItem<K extends Kind>(id: string, changes: Partial<Fields[K]> & Extra) {
  const check = await loadCheck()
  await db.transaction('rw', db.items, async () => {
    const item = await db.items.get(id)
    if (!item) throw new Error('Item não encontrado')
    const next = { ...item, ...changes, updatedAt: new Date().toISOString() } as Item
    check(next)
    await db.items.put(next)
  })
}

/** Cria ou troca um item de id conhecido (por exemplo, o registro de um dia). Tira da lixeira, se estiver lá. */
export async function putItem<K extends Kind>(id: string, kind: K, values: Fields[K], parentId: string | null = null) {
  const check = await loadCheck()
  await db.transaction('rw', db.items, db.tombstones, async () => {
    const old = await db.items.get(id)
    const now = new Date().toISOString()
    const next = { ...newRecord(), ...old, ...values, id, kind, parentId, deletedAt: null, deletedWith: null, updatedAt: now } as unknown as Item
    check(next)
    await db.items.put(next)
    await db.tombstones.delete(id)
  })
}

/** Apaga de vez, sem passar pela lixeira. Só para marcações que a própria tela desfaz (hábito do dia, por exemplo). */
export async function eraseItem(id: string) {
  await db.transaction('rw', db.items, db.tombstones, async () => {
    await db.items.delete(id)
    await db.tombstones.put({ id, deletedAt: new Date().toISOString() })
  })
}

export async function listItems<K extends Kind>(kind: K, parentId?: string) {
  const items = await db.items.where('kind').equals(kind).toArray()
  return items
    .filter((item) => !item.deletedAt && (parentId === undefined || item.parentId === parentId))
    .toSorted((a, b) => (a.createdAt < b.createdAt ? -1 : 1)) as unknown as Item<K>[]
}

/** Lista viva: a tela se refaz sozinha quando algo muda. Indefinida enquanto carrega. */
export function useItems<K extends Kind>(kind: K, parentId?: string) {
  return useLiveQuery(() => listItems(kind, parentId), [kind, parentId])
}

/** Um item pelo id. Nulo se não existe ou está na lixeira. */
export function useItem<K extends Kind>(kind: K, id: string | undefined | null) {
  return useLiveQuery(async () => {
    const item = id ? await db.items.get(id) : undefined
    return item && item.kind === kind && !item.deletedAt ? (item as unknown as Item<K>) : null
  }, [kind, id])
}
