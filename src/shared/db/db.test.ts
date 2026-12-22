import 'fake-indexeddb/auto'
import { Dexie } from 'dexie'
import { expect, test } from 'vitest'
import { db, newRecord } from './db.ts'

test('da versão 1 para a atual: nenhuma tarefa muda, e uma cópia de antes fica guardada', async () => {
  const tasks = ['Comprar cartolina', 'Devolver o livro'].map((title, i) => ({
    ...newRecord(),
    title,
    status: i ? 'done' : 'todo',
    completedAt: i ? '2026-12-22T17:00:00.000Z' : null,
  }))
  const old = new Dexie('meu-hub')
  old.version(1).stores({ tasks: 'id, createdAt' })
  await old.table('tasks').bulkAdd(tasks)
  old.close()

  await db.open()
  const byId = (list: { id: string }[]) => list.toSorted((a, b) => a.id.localeCompare(b.id))
  expect(byId(await db.tasks.toArray())).toEqual(byId(tasks))
  const [copy, ...others] = await db.snapshots.toArray()
  expect(others).toEqual([])
  expect(copy).toMatchObject({ reason: 'migration', schemaVersion: 1 })
  expect(byId(copy.data.tasks)).toEqual(byId(tasks))
})
