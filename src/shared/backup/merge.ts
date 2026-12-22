import type { List, Task, Tombstone } from '../db/db.ts'
import type { BackupData } from './export.ts'

/** Uma versão de um item: a tarefa ou a lista, ou só o registro mínimo se foi apagada de vez. */
type Version = { id: string; when: string; task?: Task; list?: List; tombstone?: Tombstone }

export interface Conflict {
  id: string
  here: Version
  backup: Version
  winner: 'here' | 'backup'
}

/** Calcula o que gravar para juntar o backup com o que está aqui. Não grava nada. */
export function mergeData(here: BackupData, backup: BackupData) {
  const current = new Map(versions(here).map((version) => [version.id, version]))
  const writes: Version[] = []
  const conflicts: Conflict[] = []
  let added = 0
  let addedToTrash = 0
  let addedLists = 0

  for (const incoming of versions(backup)) {
    const old = current.get(incoming.id)
    const winner = !old || wins(incoming, old) ? 'backup' : 'here'
    if (winner === 'backup') writes.push(incoming)
    if (old && differs(incoming, old)) conflicts.push({ id: old.id, here: old, backup: incoming, winner })
    if (!old && incoming.task) {
      if (incoming.task.deletedAt) addedToTrash++
      else added++
    }
    if (!old && incoming.list && !incoming.list.deletedAt) addedLists++
  }
  return {
    tasks: writes.flatMap(({ task }) => task ?? []),
    lists: writes.flatMap(({ list }) => list ?? []),
    tombstones: writes.flatMap(({ tombstone }) => tombstone ?? []),
    conflicts,
    added,
    addedToTrash,
    addedLists,
  }
}

function versions({ tasks, lists, tombstones }: BackupData): Version[] {
  return [
    ...tasks.map((task) => ({ id: task.id, when: task.updatedAt, task })),
    ...lists.map((list) => ({ id: list.id, when: list.updatedAt, list })),
    ...tombstones.map((tombstone) => ({ id: tombstone.id, when: tombstone.deletedAt, tombstone })),
  ]
}

/** Vence a mais recente. No empate a regra é fixa, para dar o mesmo resultado nos dois aparelhos. */
function wins(a: Version, b: Version) {
  if (a.when !== b.when) return a.when > b.when
  if (!a.tombstone !== !b.tombstone) return !!a.tombstone
  return text(a) > text(b)
}

/** Mudança só de `updatedAt` (marcar e desmarcar, por exemplo) não é conflito para a pessoa. */
function differs(a: Version, b: Version) {
  return text(a, { updatedAt: '' }) !== text(b, { updatedAt: '' })
}

function text({ task, list }: Version, changes = {}) {
  const item = task ?? list
  return item ? JSON.stringify(sorted({ ...item, ...changes })) : ''
}

/** Mesma ordem de campos em todos os níveis, para comparar só o conteúdo. */
function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted)
  if (!value || typeof value !== 'object') return value
  const entries = Object.entries(value).toSorted(([a], [b]) => (a < b ? -1 : 1))
  return Object.fromEntries(entries.map(([key, inner]) => [key, sorted(inner)]))
}
