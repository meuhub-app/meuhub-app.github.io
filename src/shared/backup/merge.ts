import type { Task, Tombstone } from '../db/db.ts'
import type { BackupData } from './export.ts'

/** Uma versão de um item: a tarefa, ou só o registro mínimo se ela foi apagada de vez. */
type Version = { id: string; when: string; task?: Task; tombstone?: Tombstone }

export interface Conflict {
  id: string
  here: Omit<Version, 'id'>
  backup: Omit<Version, 'id'>
  winner: 'here' | 'backup'
}

/** Calcula o que gravar para juntar o backup com o que está aqui. Não grava nada. */
export function mergeData(here: BackupData, backup: BackupData) {
  const current = new Map(versions(here).map((version) => [version.id, version]))
  const tasks: Task[] = []
  const tombstones: Tombstone[] = []
  const conflicts: Conflict[] = []
  let added = 0
  let addedToTrash = 0

  for (const incoming of versions(backup)) {
    const old = current.get(incoming.id)
    if (old && !wins(incoming, old)) {
      if (differs(incoming, old)) conflicts.push(conflict(old, incoming, 'here'))
      continue
    }
    if (old && differs(incoming, old)) conflicts.push(conflict(old, incoming, 'backup'))
    if (!old && incoming.task) {
      if (incoming.task.deletedAt) addedToTrash++
      else added++
    }
    if (incoming.task) tasks.push(incoming.task)
    if (incoming.tombstone) tombstones.push(incoming.tombstone)
  }
  return { tasks, tombstones, conflicts, added, addedToTrash }
}

function versions({ tasks, tombstones }: BackupData): Version[] {
  return [
    ...tasks.map((task) => ({ id: task.id, when: task.updatedAt, task })),
    ...tombstones.map((tombstone) => ({ id: tombstone.id, when: tombstone.deletedAt, tombstone })),
  ]
}

/** Vence a mais recente. No empate a regra é fixa, para dar o mesmo resultado nos dois aparelhos. */
function wins(a: Version, b: Version) {
  if (a.when !== b.when) return a.when > b.when
  if (!a.task !== !b.task) return !a.task
  return text(a.task) > text(b.task)
}

/** Mudança só de `updatedAt` (marcar e desmarcar, por exemplo) não é conflito para a pessoa. */
function differs(a: Version, b: Version) {
  return text(a.task && { ...a.task, updatedAt: '' }) !== text(b.task && { ...b.task, updatedAt: '' })
}

function text(task?: Task) {
  return task ? JSON.stringify(task, Object.keys(task).toSorted()) : ''
}

function conflict(old: Version, incoming: Version, winner: Conflict['winner']): Conflict {
  return { id: old.id, here: old, backup: incoming, winner }
}
