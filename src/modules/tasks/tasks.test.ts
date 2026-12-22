import 'fake-indexeddb/auto'
import { beforeEach, expect, test, vi } from 'vitest'
import { db } from '../../shared/db/db.ts'
import { moveToTrash } from '../../shared/db/trash.ts'
import { createTask, listTasks, renameTask, setTaskDone } from './tasks.ts'

beforeEach(async () => {
  vi.useRealTimers()
  await db.tasks.clear()
})

function at(time: string) {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(time) })
}

test('cria a tarefa com todos os campos que um registro precisa ter', async () => {
  at('2027-03-09T12:00:00.000Z')
  await createTask('  Comprar cartolina  ')
  const [task] = await listTasks()
  expect(task).toEqual({
    id: expect.stringMatching(/^[0-9a-f-]{36}$/),
    createdAt: '2027-03-09T12:00:00.000Z',
    updatedAt: '2027-03-09T12:00:00.000Z',
    deletedAt: null,
    deletedWith: null,
    tags: [],
    favorite: false,
    title: 'Comprar cartolina',
    status: 'todo',
    completedAt: null,
  })
})

test('a mais nova aparece primeiro', async () => {
  at('2027-03-09T12:00:00.000Z')
  await createTask('Primeira')
  at('2027-03-09T12:00:01.000Z')
  await createTask('Segunda')
  expect((await listTasks()).map((task) => task.title)).toEqual(['Segunda', 'Primeira'])
})

test('concluir marca a hora, e desmarcar limpa', async () => {
  at('2027-03-09T12:00:00.000Z')
  await createTask('Estudar')
  const [{ id }] = await listTasks()
  at('2027-03-09T15:30:00.000Z')
  await setTaskDone(id, true)
  expect(await db.tasks.get(id)).toMatchObject({
    status: 'done',
    completedAt: '2027-03-09T15:30:00.000Z',
    updatedAt: '2027-03-09T15:30:00.000Z',
    createdAt: '2027-03-09T12:00:00.000Z',
  })
  at('2027-03-09T16:00:00.000Z')
  await setTaskDone(id, false)
  expect(await db.tasks.get(id)).toMatchObject({ status: 'todo', completedAt: null, updatedAt: '2027-03-09T16:00:00.000Z' })
})

test('renomear salva o novo título e a hora da mudança', async () => {
  at('2027-03-09T12:00:00.000Z')
  await createTask('Entregar relatorio')
  const [{ id }] = await listTasks()
  at('2027-03-09T12:05:00.000Z')
  await renameTask(id, 'Entregar relatório')
  expect(await db.tasks.get(id)).toMatchObject({ title: 'Entregar relatório', updatedAt: '2027-03-09T12:05:00.000Z' })
})

test('várias edições seguidas terminam no último texto', async () => {
  await createTask('a')
  const [{ id }] = await listTasks()
  await Promise.all(['ab', 'abc', 'abcd'].map((title) => renameTask(id, title)))
  expect((await db.tasks.get(id))?.title).toBe('abcd')
})

test('título vazio não é salvo', async () => {
  await expect(createTask('   ')).rejects.toThrow()
  await createTask('Continua igual')
  const [{ id }] = await listTasks()
  await expect(renameTask(id, ' ')).rejects.toThrow()
  expect((await listTasks()).map((task) => task.title)).toEqual(['Continua igual'])
})

test('editar uma tarefa que não existe mais avisa em vez de fingir que salvou', async () => {
  await expect(renameTask('nao-existe', 'Oi')).rejects.toThrow()
  await expect(setTaskDone('nao-existe', true)).rejects.toThrow()
})

test('as tarefas continuam no banco depois de fechar e abrir', async () => {
  await createTask('Devolver o livro')
  db.close()
  await db.open()
  expect((await listTasks()).map((task) => task.title)).toEqual(['Devolver o livro'])
})

test('a lista esconde o que está na lixeira', async () => {
  await createTask('Fica')
  await createTask('Vai para a lixeira')
  const task = (await listTasks()).find(({ title }) => title !== 'Fica')!
  await moveToTrash(task.id)
  expect((await listTasks()).map(({ title }) => title)).toEqual(['Fica'])
})
