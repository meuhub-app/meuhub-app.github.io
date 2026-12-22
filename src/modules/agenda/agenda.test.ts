import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db } from '../../shared/db/db.ts'
import type { CalendarItem } from '../../shared/module.ts'
import { calendar, removeEvent, saveEvent, shift, type Event, type EventValues } from './events.ts'
import { agendaModule } from './index.ts'
import { placeItems } from './layout.ts'

beforeEach(() => db.items.clear())
// 01/03/2027 é uma segunda-feira.
const weekly: EventValues = { title: 'Treino', day: '2027-03-01', start: '18:00', end: '19:30', place: '', notes: '', color: 'pink', repeat: { unit: 'week', every: 1, weekdays: [1], anchor: '2027-03-01' }, until: null }
const list = async (from = '2027-03-01', to = '2027-03-31') => (await calendar(from, to)).map(({ day, title, time }) => `${day.slice(8)} ${time} ${title}`).toSorted()
const first = async () => (await db.items.toArray())[0] as unknown as Event

async function start() {
  await saveEvent(weekly)
  expect(await list()).toEqual(['01', '08', '15', '22', '29'].map((day) => `${day} 18:00 Treino`))
  return first()
}

test('editar só este: os outros dias não mudam, e desfazer volta tudo', async () => {
  const event = await start()
  const undo = await saveEvent({ ...weekly, day: '2027-03-09', title: 'Treino extra' }, event, '2027-03-08', 'one')
  expect(await list()).toEqual(['01 18:00 Treino', '09 18:00 Treino extra', '15 18:00 Treino', '22 18:00 Treino', '29 18:00 Treino'])
  await undo()
  expect(await list()).toHaveLength(5)
  expect((await list())[1]).toBe('08 18:00 Treino')
})

test('editar este e os próximos: os anteriores ficam como eram', async () => {
  const event = await start()
  const undo = await saveEvent({ ...weekly, day: '2027-03-16', start: '10:00', end: null }, event, '2027-03-15', 'next')
  expect(await list()).toEqual(['01 18:00 Treino', '08 18:00 Treino', '16 10:00 Treino', '23 10:00 Treino', '30 10:00 Treino'])
  await undo()
  expect(await list()).toHaveLength(5)
})

test('editar todos: a série inteira anda, e as exceções vão junto', async () => {
  const event = await start()
  await removeEvent(event, '2027-03-08', 'one')
  await saveEvent({ ...weekly, day: '2027-03-17' }, event, '2027-03-15', 'all')
  expect(await list()).toEqual(['03', '17', '24', '31'].map((day) => `${day} 18:00 Treino`))
})

test('excluir só este, os próximos ou todos', async () => {
  const event = await start()
  const undoOne = await removeEvent(event, '2027-03-08', 'one')
  expect(await list()).toHaveLength(4)
  await undoOne()
  const undoNext = await removeEvent(event, '2027-03-15', 'next')
  expect(await list()).toHaveLength(2)
  await undoNext()
  const undoAll = await removeEvent(event, '2027-03-15', 'all')
  expect(await list()).toEqual([])
  await undoAll()
  expect(await list()).toHaveLength(5)
})

test('arrastar muda só aquele dia e mantém a duração', async () => {
  await start()
  const item = (await calendar('2027-03-08', '2027-03-08'))[0]
  await item.move!('2027-03-10', '07:00')
  expect((await calendar('2027-03-10', '2027-03-10'))[0]).toMatchObject({ time: '07:00', end: '08:30' })
  expect(await list()).toHaveLength(5)
  expect(shift('18:00', '19:30', '23:00')).toEqual({ start: '23:00', end: '23:59' })
})

test('itens no mesmo horário dividem a largura', () => {
  const item = (time: string, end: string) => ({ id: time, time, end, label: 'Evento' }) as CalendarItem
  const places = placeItems([item('08:00', '10:00'), item('09:00', '11:00'), item('10:00', '11:00'), item('14:00', '15:00')])
  expect(places.map(({ lane, lanes, top }) => [top, lane, lanes])).toEqual([[480, 0, 2], [540, 1, 2], [600, 0, 2], [840, 0, 1]])
})

test('a frase "evento: ensaio sábado 15h"', () => {
  const { understand } = agendaModule.adds![0]
  expect(understand!('evento: ensaio sábado 15h', '2027-03-09')).toEqual({ title: 'ensaio', day: '2027-03-13', start: '15:00' })
  expect(understand!('comprar ingresso do evento', '2027-03-09')).toBeNull()
})
