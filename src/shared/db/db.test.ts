import 'fake-indexeddb/auto'
import { Dexie } from 'dexie'
import { beforeEach, expect, test } from 'vitest'
import { db, newRecord, newTask, taskDefaults } from './db.ts'

const byId = (list: { id: string }[]) => list.toSorted((a, b) => a.id.localeCompare(b.id))
const oldTasks = () =>
  ['Comprar cartolina', 'Devolver o livro'].map((title, i) => ({
    ...newRecord(),
    title,
    status: i ? 'done' : 'todo',
    completedAt: i ? '2026-12-22T17:00:00.000Z' : null,
  }))

beforeEach(() => db.delete({ disableAutoOpen: false }))

test('da versão 1 para a atual: as tarefas ficam, com os campos novos vazios', async () => {
  const tasks = oldTasks()
  const old = new Dexie('meu-hub')
  old.version(1).stores({ tasks: 'id, createdAt' })
  await old.table('tasks').bulkAdd(tasks)
  old.close()

  await db.open()
  expect(byId(await db.tasks.toArray())).toEqual(byId(tasks.map((task) => ({ ...task, ...taskDefaults() }))))
  const copies = await db.snapshots.toArray()
  expect(copies.map((copy) => copy.schemaVersion)).toEqual([1, 2, 3])
  expect(byId(copies[0].data.tasks)).toEqual(byId(tasks))
})

test('da versão 2 para a atual: nada se perde, e a cópia guarda também os registros mínimos', async () => {
  const tasks = oldTasks()
  const tombstones = [{ id: crypto.randomUUID(), deletedAt: '2026-12-01T12:00:00.000Z' }]
  const old = new Dexie('meu-hub')
  old.version(2).stores({ tasks: 'id, createdAt, deletedAt', tombstones: 'id', snapshots: '++id', device: 'key' })
  await old.table('tasks').bulkAdd(tasks)
  await old.table('tombstones').bulkAdd(tombstones)
  await old.table('device').add({ key: 'lastBackupAt', value: '2026-12-22T12:00:00.000Z' })
  old.close()

  await db.open()
  expect(byId(await db.tasks.toArray())).toEqual(byId(tasks.map((task) => ({ ...task, ...taskDefaults() }))))
  expect(await db.tombstones.toArray()).toEqual(tombstones)
  expect((await db.device.get('lastBackupAt'))?.value).toBe('2026-12-22T12:00:00.000Z')
  const [copy, ...others] = await db.snapshots.toArray()
  expect(others.map(({ schemaVersion }) => schemaVersion)).toEqual([3])
  expect(copy).toMatchObject({ reason: 'migration', schemaVersion: 2, data: { tombstones } })
  expect(byId(copy.data.tasks)).toEqual(byId(tasks))
})

test('da versão 3 para a atual: tarefas, listas e lixeira ficam iguais, e a cópia guarda tudo', async () => {
  const list = { ...newRecord(), name: 'Escola' }
  const [a, b] = ['Ler o capítulo 2', 'Na lixeira'].map((title, i) => {
    const { projectId: _p, column: _c, ...task } = newTask(title, { listId: list.id, deletedAt: i ? '2026-12-20T10:00:00.000Z' : null })
    return task
  })
  const old = new Dexie('meu-hub')
  old.version(3).stores({
    tasks: 'id, createdAt, deletedAt, seriesId',
    lists: 'id, deletedAt',
    tombstones: 'id',
    snapshots: '++id',
    device: 'key',
  })
  await old.table('tasks').bulkAdd([a, b])
  await old.table('lists').add(list)
  old.close()

  await db.open()
  expect(byId(await db.tasks.toArray())).toEqual(byId([a, b].map((task) => ({ ...task, projectId: null, column: null }))))
  expect(await db.lists.toArray()).toEqual([list])
  expect(await db.items.count()).toBe(0)
  const [copy] = await db.snapshots.toArray()
  expect(copy).toMatchObject({ reason: 'migration', schemaVersion: 3, data: { lists: [list], tombstones: [] } })
  expect(byId(copy.data.tasks)).toEqual(byId([a, b]))
})
