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
}

export interface List extends BaseRecord {
  name: string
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
  data: { tasks: Task[]; lists?: List[]; tombstones?: Tombstone[] }
}

export const db = new Dexie('meu-hub') as Dexie & {
  tasks: EntityTable<Task, 'id'>
  lists: EntityTable<List, 'id'>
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

// Roda dentro da migração: se ela falhar, o banco inteiro continua como estava.
function copyBeforeMigration(tx: Transaction, schemaVersion: number, data: Snapshot['data']) {
  return tx.table('snapshots').add({ createdAt: new Date().toISOString(), reason: 'migration', schemaVersion, data })
}

/** Campos que entraram na versão 3 do banco, ainda vazios. */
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
