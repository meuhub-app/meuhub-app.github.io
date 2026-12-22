import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db } from '../../shared/db/db.ts'
import { updateItem } from '../../shared/db/items.ts'
import { moveToTrash } from '../../shared/db/trash.ts'
import { notesModule } from './index.ts'
import { backlinks, clearBlankNotes, createNote, findNote, onThisDay, openDiary, renameLinks, type Note } from './notes.ts'

beforeEach(() => db.items.clear())
const read = async (id: string) => (await db.items.get(id)) as unknown as Note

test('renomear a nota atualiza os links, sem ligar para maiúsculas e acentos', async () => {
  const target = await createNote({ title: 'Célula' })
  const other = await createNote({ title: 'Aula', content: 'ver [[celula]] e [[Outra]]' })
  await updateItem<'note'>(target.id, { title: 'Célula animal' })
  await renameLinks('Célula', 'Célula animal')
  expect((await read(other.id)).content).toBe('ver [[Célula animal]] e [[Outra]]')
  expect(backlinks([await read(other.id)], 'célula ANIMAL')).toHaveLength(1)
})

test('se outra nota ainda tem o nome antigo, os links continuam com ela', async () => {
  await createNote({ title: 'Prova' })
  const other = await createNote({ content: '[[Prova]]' })
  await renameLinks('Prova', 'Prova 2')
  expect((await read(other.id)).content).toBe('[[Prova]]')
})

test('título com colchetes ainda pode receber link', async () => {
  const note = await createNote({ title: 'Lista [A]' })
  expect(findNote([note], 'lista a')).toBe(note)
})

test('o diário tem uma página por dia, e a da lixeira volta com o texto', async () => {
  const id = await openDiary('2027-03-09')
  expect(await openDiary('2027-03-09')).toBe(id)
  await updateItem<'note'>(id, { content: 'choveu' })
  await moveToTrash(id)
  await openDiary('2027-03-09')
  expect(await read(id)).toMatchObject({ content: 'choveu', day: '2027-03-09', deletedAt: null })
  await openDiary('2026-03-09').then((old) => updateItem<'note'>(old, { content: 'ano passado' }))
  const notes = (await db.items.toArray()) as unknown as Note[]
  expect(onThisDay(notes, '2027-03-09').map(({ content }) => content)).toEqual(['ano passado'])
})

test('só some a nota em branco e antiga', async () => {
  await createNote({})
  await createNote({ title: 'com título' })
  await clearBlankNotes()
  expect(await db.items.count()).toBe(2)
  await clearBlankNotes(Date.now() + 3_600_000)
  expect((await db.items.toArray()).map((note) => (note as unknown as Note).title)).toEqual(['com título'])
})

test('a frase "nota: ideia para o jogo" vira uma nota', () => {
  const { understand } = notesModule.adds![0]
  expect(understand!('nota: ideia para o jogo', '2027-03-09')).toEqual({ title: 'ideia para o jogo' })
  expect(understand!('nota da prova', '2027-03-09')).toBeNull()
})
