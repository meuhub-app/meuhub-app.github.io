import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { db, taskDefaults } from '../../shared/db/db.ts'
import { moveToTrash } from '../../shared/db/trash.ts'
import { createTask, listTasks, setDayPriority, setTaskDone, updateTask } from './tasks.ts'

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
    ...taskDefaults(),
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
  await updateTask(id, { title: 'Entregar relatório' })
  expect(await db.tasks.get(id)).toMatchObject({ title: 'Entregar relatório', updatedAt: '2027-03-09T12:05:00.000Z' })
})

test('várias edições seguidas terminam no último texto', async () => {
  await createTask('a')
  const [{ id }] = await listTasks()
  await Promise.all(['ab', 'abc', 'abcd'].map((title) => updateTask(id, { title })))
  expect((await db.tasks.get(id))?.title).toBe('abcd')
})

test('título vazio não é salvo', async () => {
  await expect(createTask('   ')).rejects.toThrow()
  await createTask('Continua igual')
  const [{ id }] = await listTasks()
  await expect(updateTask(id, { title: ' ' })).rejects.toThrow()
  expect((await listTasks()).map((task) => task.title)).toEqual(['Continua igual'])
})

test('editar uma tarefa que não existe mais avisa em vez de fingir que salvou', async () => {
  await expect(updateTask('nao-existe', { title: 'Oi' })).rejects.toThrow()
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

test('tirar o prazo tira também a hora', async () => {
  await createTask('Entregar')
  const [{ id }] = await listTasks()
  await updateTask(id, { dueDate: '2027-04-15', dueTime: '14:00', priority: 'high' })
  expect(await db.tasks.get(id)).toMatchObject({ dueDate: '2027-04-15', dueTime: '14:00', priority: 'high' })
  await updateTask(id, { dueDate: null })
  expect(await db.tasks.get(id)).toMatchObject({ dueDate: null, dueTime: null, priority: 'high' })
})

test('etiquetas ficam sem #, sem espaço e sem repetição', async () => {
  await createTask('Entregar')
  const [{ id }] = await listTasks()
  await updateTask(id, { tags: ['#escola', ' Escola ', 'química, prova', ''] })
  expect((await db.tasks.get(id))?.tags).toEqual(['escola', 'química', 'prova'])
})

test('subtarefa sem título não é gravada', async () => {
  await createTask('Trabalho')
  const [{ id }] = await listTasks()
  const part = { id: crypto.randomUUID(), title: ' Capa ', done: false }
  await updateTask(id, { subtasks: [part, { id: crypto.randomUUID(), title: '  ', done: false }] })
  expect((await db.tasks.get(id))?.subtasks).toEqual([{ ...part, title: 'Capa' }])
})

test('concluir conclui também as subtarefas abertas, e desfazer devolve cada uma como estava', async () => {
  await createTask('Trabalho')
  const [{ id }] = await listTasks()
  const subtasks = ['Capa', 'Texto', 'Fotos'].map((title, i) => ({ id: crypto.randomUUID(), title, done: i === 0 }))
  await updateTask(id, { subtasks })
  const result = await setTaskDone(id, true)
  expect((await db.tasks.get(id))?.subtasks.every((part) => part.done)).toBe(true)
  expect(result?.text).toBe('Tarefa e 2 subtarefas concluídas')
  await result?.undo()
  expect(await db.tasks.get(id)).toMatchObject({ status: 'todo', completedAt: null, subtasks })
})

test('sem subtarefa aberta, concluir não precisa de aviso', async () => {
  await createTask('Simples')
  const [{ id }] = await listTasks()
  expect(await setTaskDone(id, true)).toBeUndefined()
})

describe('tarefa que se repete', () => {
  const day = (date: string) => new Date(`${date}T12:00:00`).toISOString()
  const all = async () => (await db.tasks.toArray()).toSorted((a, b) => a.dueDate!.localeCompare(b.dueDate!))

  async function createDaily(dueDate: string) {
    at(day(dueDate))
    await createTask('Tomar remédio')
    const [{ id }] = await listTasks()
    await updateTask(id, { dueDate, tags: ['casa'], subtasks: [{ id: crypto.randomUUID(), title: 'Água', done: true }] })
    await updateTask(id, { repeat: { unit: 'day', every: 1, weekdays: [], anchor: dueDate } })
    return id
  }

  test('concluir cria só a próxima, com os mesmos dados e as subtarefas desmarcadas', async () => {
    const id = await createDaily('2027-03-09')
    const result = await setTaskDone(id, true)
    const [first, second, ...others] = await all()
    expect(others).toEqual([])
    expect(first).toMatchObject({ id, status: 'done', seriesId: id })
    expect(second).toMatchObject({ title: 'Tomar remédio', status: 'todo', dueDate: '2027-03-10', tags: ['casa'], seriesId: id })
    expect(second.subtasks).toMatchObject([{ title: 'Água', done: false }])
    expect(result?.text).toBe('Concluída. A próxima é amanhã.')
  })

  test('atrasada 3 dias volta uma vez só, amanhã', async () => {
    const id = await createDaily('2027-03-06')
    at(day('2027-03-09'))
    await setTaskDone(id, true)
    expect((await all()).map((task) => task.dueDate)).toEqual(['2027-03-06', '2027-03-10'])
  })

  test('desfazer ou desmarcar tira a próxima; concluir de novo não duplica', async () => {
    const id = await createDaily('2027-03-09')
    const result = await setTaskDone(id, true)
    await result?.undo()
    expect(await all()).toMatchObject([{ id, status: 'todo', subtasks: [{ done: true }] }])
    await setTaskDone(id, true)
    await setTaskDone(id, false)
    expect(await all()).toHaveLength(1)
    await setTaskDone(id, true)
    expect(await all()).toHaveLength(2)
    expect(await db.tombstones.count()).toBe(0)
  })

  test('se a próxima já foi mudada, desmarcar não a apaga, e concluir de novo não cria outra', async () => {
    const id = await createDaily('2027-03-09')
    await setTaskDone(id, true)
    const [, next] = await all()
    at('2027-03-09T18:00:00.000Z')
    await updateTask(next.id, { title: 'Tomar remédio novo' })
    await setTaskDone(id, false)
    await setTaskDone(id, true)
    expect((await all()).map((task) => task.title)).toEqual(['Tomar remédio', 'Tomar remédio novo'])
  })

  test('dois aparelhos que concluem a mesma tarefa criam a próxima com o mesmo id', async () => {
    const id = await createDaily('2027-03-09')
    const before = await db.tasks.get(id)
    await setTaskDone(id, true)
    const [, here] = await all()
    await db.tasks.clear()
    await db.tasks.add(before!)
    at('2027-03-09T20:00:00.000Z')
    await setTaskDone(id, true)
    const [, there] = await all()
    expect(there.id).toBe(here.id)
  })

  test('mudar o prazo muda o ritmo; tirar o prazo para a repetição', async () => {
    const id = await createDaily('2027-03-09') // terça-feira
    await updateTask(id, { repeat: { unit: 'week', every: 1, weekdays: [2], anchor: '2027-03-09' } })
    await updateTask(id, { dueDate: '2027-03-11' })
    expect((await db.tasks.get(id))?.repeat).toMatchObject({ weekdays: [4], anchor: '2027-03-11' })
    await updateTask(id, { dueDate: null })
    expect((await db.tasks.get(id))?.repeat).toBeNull()
  })
})

test('criar já com os campos aplica as mesmas regras de editar', async () => {
  const task = await createTask(' Entregar ', { dueDate: null, dueTime: '14:00', tags: ['#escola escola'], priority: 'high' })
  expect(await db.tasks.get(task.id)).toMatchObject({ title: 'Entregar', dueTime: null, tags: ['escola'], priority: 'high' })
})

test('só uma tarefa é a prioridade do dia, e escolher outra troca', async () => {
  const [a, b, old] = [await createTask('A'), await createTask('B'), await createTask('Ontem')]
  await db.tasks.update(old.id, { priorityDay: '2027-03-08' })
  await setDayPriority(a.id, '2027-03-09')
  await setDayPriority(b.id, '2027-03-09')
  const days = async () => Object.fromEntries((await db.tasks.toArray()).map((task) => [task.title, task.priorityDay]))
  expect(await days()).toEqual({ A: null, B: '2027-03-09', Ontem: '2027-03-08' })
  await setDayPriority(null, '2027-03-09')
  expect(await days()).toEqual({ A: null, B: null, Ontem: '2027-03-08' })
})
