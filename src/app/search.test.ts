import 'fake-indexeddb/auto'
import { expect, test } from 'vitest'
import { db, newTask } from '../shared/db/db.ts'
import { createItem } from '../shared/db/items.ts'
import { samples } from '../shared/db/samples.ts'
import { countTags, readAll, search } from './search.ts'

test('acha sem acento, em qualquer ordem, no título, no texto e na etiqueta; nunca na lixeira', async () => {
  await db.tasks.bulkAdd([
    newTask('Entregar redação de História', { tags: ['Escola'] }),
    newTask('Ler', { description: 'capítulo sobre a história do Brasil', tags: ['escola'] }),
    newTask('História na lixeira', { deletedAt: '2027-01-01T00:00:00.000Z' }),
  ])
  await createItem('note', { ...samples.note, title: 'História do jogo' }, { tags: ['jogo'] })
  await createItem('habitLog', samples.habitLog)
  const all = await readAll()
  const titles = (query: string) => search(all, query).map(({ title }) => title)

  expect(titles('HISTORIA')).toEqual(['História do jogo', 'Entregar redação de História', 'Ler'])
  expect(titles('historia redacao')).toEqual(['Entregar redação de História'])
  expect(titles('#escola').toSorted()).toEqual(['Entregar redação de História', 'Ler'])
  expect(titles(' ')).toEqual([])
  expect(countTags(all)).toMatchObject([{ name: expect.stringMatching(/^escola$/i), count: 2 }, { name: 'jogo', count: 1 }])
})
