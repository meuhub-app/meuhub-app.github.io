import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db } from '../../shared/db/db.ts'
import { createItem, listItems } from '../../shared/db/items.ts'
import { samples } from '../../shared/db/samples.ts'
import { makeIcs } from '../../shared/ics.ts'
import { formatHours, formatLiters, lastNights, markMedicine, markStep, medicineEvents, reminders, sleepMinutes } from './health.ts'

beforeEach(() => db.items.clear())
const day = '2027-03-09'

test('sono que atravessa a meia-noite', () => {
  expect(sleepMinutes({ start: '23:00', end: '06:30' })).toBe(450)
  expect(sleepMinutes({ start: '00:30', end: '07:00' })).toBe(390)
  expect(sleepMinutes({ start: '14:00', end: '14:40' })).toBe(40)
  expect([40, 450, 480].map(formatHours)).toEqual(['40 min', '7 h 30', '8 h'])
  expect(formatLiters(1250)).toBe('1,25 L')
})

test('noites: soma o cochilo e deixa vazio o que não foi anotado', async () => {
  await createItem('sleep', { day, start: '23:00', end: '07:00', quality: 4 })
  await createItem('sleep', { day, start: '14:00', end: '14:30', quality: 3 })
  expect(lastNights(await listItems('sleep'), day, 2)).toEqual([{ day: '2027-03-08', minutes: 0 }, { day, minutes: 510 }])
})

test('remédio e rotina: marcar duas vezes não duplica, e desmarcar tira', async () => {
  const medicine = await createItem('medicine', samples.medicine)
  await markMedicine(medicine.id, day, '08:00', true)
  await markMedicine(medicine.id, day, '08:00', true)
  expect(await listItems('medicineLog')).toHaveLength(1)
  await markMedicine(medicine.id, day, '08:00', false)
  expect(await listItems('medicineLog')).toEqual([])

  const routine = await createItem('routine', samples.routine)
  const step = routine.steps[0].id
  await markStep(routine.id, day, [step])
  expect((await listItems('routineLog'))[0]).toMatchObject({ day, done: [step], parentId: routine.id })
  await markStep(routine.id, day, [])
  expect(await listItems('routineLog')).toEqual([])
})

test('remédio já tomado não avisa mais', async () => {
  const { id } = await createItem('medicine', { ...samples.medicine, times: ['08:00', '20:00'] })
  await markMedicine(id, day, '08:00', true)
  expect((await reminders(day)).map(({ time }) => time)).toEqual(['20:00'])
  expect(await reminders('2027-03-10')).toHaveLength(2)
})

test('remédios viram avisos diários na hora certa', async () => {
  const medicine = await createItem('medicine', { name: 'Vitamina', dose: '1 comprimido', times: ['08:00', '20:00'], notes: '', active: true })
  const stopped = await createItem('medicine', { name: 'Outro', dose: '', times: ['10:00'], notes: '', active: false })
  const text = makeIcs(medicineEvents([medicine, stopped], day))
  expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(2)
  expect(text.match(/RRULE:FREQ=DAILY/g)).toHaveLength(2)
  expect(text.match(/TRIGGER:PT0M/g)).toHaveLength(2)
  expect(text).toContain('DTSTART:20270309T200000')
})
