import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db } from '../../shared/db/db.ts'
import { moveToTrash } from '../../shared/db/trash.ts'
import { createList, listLists, renameList } from './lists.ts'

beforeEach(() => db.lists.clear())

test('cria, renomeia e mostra em ordem alfabética, sem as excluídas', async () => {
  const id = await createList('  Escola ')
  await createList('Água e luz')
  await createList('Casa')
  await moveToTrash(await createList('Antiga'))
  await renameList(id, 'Faculdade')
  expect((await listLists()).map((list) => list.name)).toEqual(['Água e luz', 'Casa', 'Faculdade'])
})

test('nome vazio não é aceito', async () => {
  await expect(createList('  ')).rejects.toThrow()
})
