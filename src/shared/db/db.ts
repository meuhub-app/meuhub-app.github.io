import { Dexie, type EntityTable, type Transaction } from 'dexie'

/** Campos que todo registro tem. Momentos são texto em UTC (ISO). */
export interface BaseRecord {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  /** Item pai que levou este para a lixeira. */
  deletedWith: string | null
  tags: string[]
  favorite: boolean
}

export interface Task extends BaseRecord {
  title: string
  status: 'todo' | 'done'
  completedAt: string | null
}

/** O que sobra de um item apagado de vez, para ele não voltar ao juntar backups. */
export interface Tombstone {
  id: string
  deletedAt: string
}

/** Cópia interna dos dados, feita antes de mudanças grandes. */
export interface Snapshot {
  id: number
  createdAt: string
  reason: 'migration' | 'import' | 'restore'
  schemaVersion: number
  data: { tasks: Task[]; tombstones?: Tombstone[] }
}

export const db = new Dexie('meu-hub') as Dexie & {
  tasks: EntityTable<Task, 'id'>
  tombstones: EntityTable<Tombstone, 'id'>
  snapshots: EntityTable<Snapshot, 'id'>
  /** Valores só deste aparelho, que não entram no backup. */
  device: EntityTable<{ key: string; value: string }, 'key'>
}

// Nunca mude uma versão já publicada: crie a próxima, com a migração e o teste dela.
db.version(1).stores({
  tasks: 'id, createdAt',
})
db.version(2)
  .stores({
    tasks: 'id, createdAt, deletedAt',
    tombstones: 'id',
    snapshots: '++id',
    device: 'key',
  })
  .upgrade(async (tx) => copyBeforeMigration(tx, 1, { tasks: await tx.table('tasks').toArray() }))

// Roda dentro da migração: se ela falhar, o banco inteiro continua como estava.
function copyBeforeMigration(tx: Transaction, schemaVersion: number, data: Snapshot['data']) {
  return tx.table('snapshots').add({ createdAt: new Date().toISOString(), reason: 'migration', schemaVersion, data })
}

export function newRecord(): BaseRecord {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    deletedWith: null,
    tags: [],
    favorite: false,
  }
}
