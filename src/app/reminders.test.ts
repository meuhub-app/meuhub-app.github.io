import { expect, test } from 'vitest'
import type { CalendarItem } from '../shared/module.ts'
import { addMarks, dueReminders, fromCalendar, isQuiet, markOf, usualQuiet } from './reminders.ts'

const day = '2027-03-09'
const item = (id: string, changes: Partial<CalendarItem> = {}) => ({ id, day, time: '15:00', title: id, label: 'Evento', color: 'blue', to: '/', ...changes }) as CalendarItem

test('avisa de 10 minutos antes até meia hora depois', () => {
  const list = fromCalendar([item('a')], day)
  const at = (time: string) => dueReminders(list, time).length
  expect(['14:49', '14:50', '15:00', '15:30', '15:31'].map(at)).toEqual([0, 1, 1, 1, 0])
})

test('não avisa aula, item feito, sem hora ou de outro dia', () => {
  expect(fromCalendar([item('a', { silent: true }), item('b', { done: true }), item('c', { time: null }), item('d', { day: '2027-03-10' })], day)).toEqual([])
})

test('silêncio que passa pela meia-noite', () => {
  expect(['21:59', '22:00', '03:00', '06:59', '07:00'].map((time) => isQuiet(time, usualQuiet))).toEqual([false, true, true, true, false])
  expect(['12:59', '13:00', '14:00'].map((time) => isQuiet(time, ['13:00', '14:00']))).toEqual([false, true, false])
  expect(isQuiet('10:00', ['08:00', '08:00'])).toBe(false)
})

test('o que já avisou é lembrado só no próprio dia', () => {
  const mark = markOf({ id: 'remedio 0800' } as Parameters<typeof markOf>[0], day)
  expect(mark).toBe('2027-03-09/remedio-0800')
  expect(addMarks(['2027-03-08/x', mark], [mark, `${day}/y`], day)).toEqual([mark, `${day}/y`])
})
