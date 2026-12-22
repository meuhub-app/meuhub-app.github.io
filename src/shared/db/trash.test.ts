import 'fake-indexeddb/auto'
import { beforeEach, expect, test, vi } from 'vitest'
import { db, newRecord, newTask } from './db.ts'
import { daysLeft, listTrash, moveToTrash, purgeTrash, restoreFromTrash } from './trash.ts'

function at(time: string) {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(time) })
}

async function addTask(title: string) {
  const task = { ...newTask(''), title, status: 'todo' as const, completedAt: null }
  await db.tasks.add(task)
  return task
}

beforeEach(async () => {
  await db.tasks.clear()
  await db.lists.clear()
  await db.tombstones.clear()
  at('2027-03-01T12:00:00.000Z')
})

test('excluir guarda na lixeira, e restaurar devolve igual', async () => {
  const task = await addTask('Estudar')
  at('2027-03-02T12:00:00.000Z')
  await moveToTrash(task.id)
  expect(await listTrash()).toEqual([
    { id: task.id, kind: 'Tarefa', title: 'Estudar', deletedAt: '2027-03-02T12:00:00.000Z' },
  ])
  at('2027-03-03T12:00:00.000Z')
  await restoreFromTrash(task.id)
  expect(await listTrash()).toEqual([])
  expect(await db.tasks.get(task.id)).toEqual({ ...task, updatedAt: '2027-03-03T12:00:00.000Z' })
})

test('a lixeira mostra primeiro o que foi excluído por último', async () => {
  const [a, b] = [await addTask('A'), await addTask('B')]
  at('2027-03-02T12:00:00.000Z')
  await moveToTrash(b.id)
  at('2027-03-03T12:00:00.000Z')
  await moveToTrash(a.id)
  expect((await listTrash()).map((task) => task.title)).toEqual(['A', 'B'])
})

test('lista também vai para a lixeira, volta e é apagada depois do prazo', async () => {
  const list = { ...newRecord(), name: 'Escola' }
  await db.lists.add(list)
  const task = { ...newTask('Estudar'), listId: list.id }
  await db.tasks.add(task)

  await moveToTrash(list.id)
  expect(await listTrash()).toMatchObject([{ id: list.id, kind: 'Lista', title: 'Escola' }])
  expect(await db.tasks.get(task.id)).toEqual(task) // A tarefa fica, e volta para a lista se ela for restaurada.
  await restoreFromTrash(list.id)
  expect(await db.lists.get(list.id)).toEqual(list)

  await moveToTrash(list.id)
  at('2027-03-31T12:00:00.000Z')
  await purgeTrash()
  expect(await db.lists.count()).toBe(0)
  expect(await db.tombstones.toArray()).toMatchObject([{ id: list.id }])
})

test('a limpeza só apaga o que passou de 30 dias, e deixa o registro mínimo', async () => {
  const [old, recent, active] = [await addTask('Antiga'), await addTask('Recente'), await addTask('Ativa')]
  await moveToTrash(old.id)
  at('2027-03-01T12:00:00.001Z')
  await moveToTrash(recent.id)
  at('2027-03-31T12:00:00.000Z')
  await purgeTrash()
  expect((await db.tasks.toArray()).map((task) => task.id).toSorted()).toEqual([recent.id, active.id].toSorted())
  expect(await db.tombstones.toArray()).toEqual([{ id: old.id, deletedAt: '2027-03-01T12:00:00.000Z' }])
})

test('excluir ou restaurar algo que não existe mais avisa', async () => {
  await expect(moveToTrash('nao-existe')).rejects.toThrow()
  await expect(restoreFromTrash('nao-existe')).rejects.toThrow()
})

test('conta os dias que faltam', () => {
  at('2027-03-31T11:00:00.000Z')
  expect(daysLeft('2027-03-31T11:00:00.000Z')).toBe(30)
  expect(daysLeft('2027-03-01T12:00:00.000Z')).toBe(1)
  expect(daysLeft('2027-02-01T12:00:00.000Z')).toBe(0)
})
