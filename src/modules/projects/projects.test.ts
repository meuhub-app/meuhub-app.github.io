import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db } from '../../shared/db/db.ts'
import { createItem } from '../../shared/db/items.ts'
import { samples } from '../../shared/db/samples.ts'
import { moveToTrash, restoreFromTrash } from '../../shared/db/trash.ts'
import { createTask, listTasks, setTaskDone } from '../tasks/public.ts'
import { columnOf, moveTask, robloxSteps, usualColumns } from './projects.ts'

beforeEach(() => Promise.all([db.items.clear(), db.tasks.clear()]))
const columns = usualColumns()
const [todo, doing, , done] = columns

test('a última coluna é a das tarefas concluídas', async () => {
  const project = await createItem('project', { ...samples.project, columns, steps: robloxSteps() })
  await createTask('Porta que abre', { projectId: project.id })
  const read = async () => (await listTasks())[0]
  const column = async () => columnOf(await read(), columns)
  expect(await column()).toBe(todo.id)

  await moveTask(await read(), doing.id, columns)
  expect(await column()).toBe(doing.id)
  const { undo } = await moveTask(await read(), done.id, columns)
  expect([await column(), (await read()).status]).toEqual([done.id, 'done'])
  await undo()
  expect(await column()).toBe(doing.id)

  // Concluída pela tela Tarefas, aparece em Feito. Tirada de lá, reabre.
  await setTaskDone((await read()).id, true)
  expect(await column()).toBe(done.id)
  const back = await moveTask(await read(), todo.id, columns)
  expect([await column(), (await read()).status]).toEqual([todo.id, 'todo'])
  await back.undo()
  expect(await column()).toBe(done.id)
})

test('coluna apagada: a tarefa volta para a primeira', () => {
  expect(columnOf({ status: 'todo', column: 'sumiu' }, columns)).toBe(todo.id)
  expect(columnOf({ status: 'todo', column: done.id }, columns)).toBe(todo.id)
})

test('excluir o projeto leva as tarefas junto, e restaurar traz de volta', async () => {
  const project = await createItem('project', samples.project)
  await createTask('Do projeto', { projectId: project.id })
  await createTask('Solta')
  await moveToTrash(project.id)
  expect((await listTasks()).map(({ title }) => title)).toEqual(['Solta'])
  await restoreFromTrash(project.id)
  expect(await listTasks()).toHaveLength(2)
})
