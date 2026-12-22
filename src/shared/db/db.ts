import { Dexie, type EntityTable, type Transaction } from 'dexie'
import type { Fields, Kind } from './schemas.ts'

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

export interface Subtask {
  id: string
  title: string
  done: boolean
}

export interface Repeat {
  unit: 'day' | 'week' | 'month' | 'year'
  every: number
  /** Só para semanas. 0 é domingo. */
  weekdays: number[]
  /** Data que dá o ritmo: mantém o dia 31 depois de um mês curto. */
  anchor: string
}

export interface Task extends BaseRecord {
  title: string
  description: string
  /** AAAA-MM-DD, sem fuso. */
  dueDate: string | null
  /** HH:mm no horário local. Só existe junto com o prazo. */
  dueTime: string | null
  priority: 'high' | 'medium' | 'low' | null
  /** Pode apontar para uma lista excluída: nesse caso, vale como sem lista. */
  listId: string | null
  subtasks: Subtask[]
  repeat: Repeat | null
  /** Liga as cópias de uma mesma tarefa que se repete. */
  seriesId: string | null
  /** Dia em que esta é a prioridade do dia. */
  priorityDay: string | null
  status: 'todo' | 'done'
  completedAt: string | null
  /** Projeto a que pertence, e a coluna dela no quadro. */
  projectId: string | null
  column: string | null
}

export interface List extends BaseRecord {
  name: string
}

/** Tudo o que não é tarefa nem lista: o tipo diz quais campos existem. */
export type Item<K extends Kind = Kind> = { [P in K]: BaseRecord & { kind: P; parentId: string | null } & Fields[P] }[K]

/** O conteúdo de um anexo. Os dados dele ficam no item `file` de mesmo id. */
export interface StoredFile {
  id: string
  bytes: Uint8Array<ArrayBuffer>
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
  data: { tasks: Task[]; lists?: List[]; items?: Item[]; tombstones?: Tombstone[] }
}

export const db = new Dexie('meu-hub') as Dexie & {
  tasks: EntityTable<Task, 'id'>
  lists: EntityTable<List, 'id'>
  items: EntityTable<Item, 'id'>
  files: EntityTable<StoredFile, 'id'>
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
db.version(3)
  .stores({ tasks: 'id, createdAt, deletedAt, seriesId', lists: 'id, deletedAt' })
  .upgrade(async (tx) => {
    const tasks = tx.table('tasks')
    await copyBeforeMigration(tx, 2, { tasks: await tasks.toArray(), tombstones: await tx.table('tombstones').toArray() })
    await tasks.toCollection().modify((task) => void Object.assign(task, taskDefaults()))
  })
db.version(4)
  .stores({
    tasks: 'id, createdAt, deletedAt, seriesId, projectId',
    items: 'id, kind, parentId, createdAt, deletedAt',
    files: 'id',
  })
  .upgrade(async (tx) => {
    const [tasks, lists, tombstones] = await Promise.all(['tasks', 'lists', 'tombstones'].map((name) => tx.table(name).toArray()))
    await copyBeforeMigration(tx, 3, { tasks, lists, tombstones })
    await tx.table('tasks').toCollection().modify((task) => void Object.assign(task, { projectId: null, column: null }))
  })

/** As tabelas com itens da pessoa: vão para o backup e para a lixeira. */
export const recordTables = ['tasks', 'lists', 'items'] as const
export type RecordTable = (typeof recordTables)[number]

// Roda dentro da migração: se ela falhar, o banco inteiro continua como estava.
function copyBeforeMigration(tx: Transaction, schemaVersion: number, data: Snapshot['data']) {
  return tx.table('snapshots').add({ createdAt: new Date().toISOString(), reason: 'migration', schemaVersion, data })
}

/** Campos que entraram depois da versão 1 do banco, ainda vazios. */
export function taskDefaults() {
  return {
    description: '',
    dueDate: null,
    dueTime: null,
    priority: null,
    listId: null,
    subtasks: [],
    repeat: null,
    seriesId: null,
    priorityDay: null,
    projectId: null,
    column: null,
  }
}

export function newTask(title: string, fields: Partial<Task> = {}): Task {
  return { ...newRecord(), ...taskDefaults(), title, status: 'todo', completedAt: null, ...fields }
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
