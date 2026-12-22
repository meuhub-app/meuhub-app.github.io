import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db } from '../../shared/db/db.ts'
import { createItem, listItems } from '../../shared/db/items.ts'
import { samples } from '../../shared/db/samples.ts'
import { bySection, calendar, choreDue, doChore, endingSoon, tripText } from './home.ts'

beforeEach(() => db.items.clear())
const today = '2027-03-09'

test('tarefa de casa: vence contando da última vez, e dá para desfazer', async () => {
  expect(choreDue({ last: null, every: 7 }, today)).toBe(today)
  expect(choreDue({ last: '2027-02-28', every: 2 }, today)).toBe('2027-03-02')
  const chore = await createItem('chore', { ...samples.chore, last: '2027-03-01' })
  const undo = await doChore(chore, today)
  expect((await listItems('chore'))[0].last).toBe(today)
  await undo()
  expect((await listItems('chore'))[0].last).toBe('2027-03-01')
})

test('compras por seção, com a sem nome no fim', async () => {
  for (const [name, section] of [['Leite', ''], ['Banana', 'Frutas'], ['Maçã', 'frutas'], ['Pão', 'Padaria']]) await createItem('shopping', { ...samples.shopping, name, section })
  expect(bySection(await listItems('shopping')).map(({ name, items }) => [name, items.length])).toEqual([['Frutas', 2], ['Padaria', 1], ['', 1]])
})

test('viagem e garantia', async () => {
  const text = (start: string, end: string) => tripText({ start, end }, today)
  expect([text('2027-03-10', '2027-03-12'), text('2027-03-08', '2027-03-10'), text('2027-03-01', '2027-03-08'), text('2027-03-19', '2027-03-19')]).toEqual(['Falta 1 dia', 'Dia 2 de 3', 'Já foi', 'Faltam 10 dias'])
  expect([endingSoon('2027-04-08', today), endingSoon('2027-04-09', today), endingSoon('2027-03-08', today), endingSoon(null, today)]).toEqual([true, false, false, false])
  await createItem('trip', { ...samples.trip, start: '2027-03-10', end: '2027-03-12', plan: [{ ...samples.trip.plan[0], day: '2027-03-11' }] })
  expect((await calendar('2027-03-10', '2027-03-11')).map(({ title }) => title)).toEqual(['Férias: ida', 'Chegar'])
})
