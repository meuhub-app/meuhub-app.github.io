import { Dexie, type EntityTable } from 'dexie'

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

export const db = new Dexie('meu-hub') as Dexie & {
  tasks: EntityTable<Task, 'id'>
}

// Nunca mude uma versão já publicada: crie a próxima, com a migração e o teste dela.
db.version(1).stores({
  tasks: 'id, createdAt',
})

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
