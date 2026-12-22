import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { plusDays } from '../../shared/dates.ts'
import { db } from '../../shared/db/db.ts'
import { createItem, listItems } from '../../shared/db/items.ts'
import { markHabit, readRecords } from './habits.ts'
import { achievements, levelOf, missions, summary, xpByDay, type Records } from './progress.ts'
import { bestStreak, streak } from './streak.ts'

beforeEach(() => Promise.all([db.items.clear(), db.tasks.clear()]))
// 09/03/2027 é uma terça. A semana que começa no domingo vai de 07/03 a 13/03.
const today = '2027-03-09'
const back = (...amounts: number[]) => new Set(amounts.map((amount) => plusDays(today, -amount)))
const daily = { target: 7, restDays: 1 }

test('diário: dias seguidos, e hoje ainda não feito não quebra', () => {
  expect(streak(daily, back(0, 1, 2), today, 0)).toBe(3)
  expect(streak(daily, back(1, 2), today, 0)).toBe(2)
  expect(streak(daily, new Set(), today, 0)).toBe(0)
})

test('diário: uma folga por semana não quebra nem soma; a segunda quebra', () => {
  // Falta no dia 08 (segunda), dentro da mesma semana.
  expect(streak(daily, back(0, 2), today, 0)).toBe(2)
  // Faltas no sábado (06) e no domingo (07): semanas diferentes.
  expect(streak(daily, back(0, 1, 4, 5), today, 0)).toBe(4)
  // Faltas em 05 e 06, na mesma semana.
  expect(streak(daily, back(0, 1, 2, 5), today, 0)).toBe(3)
  expect(streak({ target: 7, restDays: 0 }, back(0, 2), today, 0)).toBe(1)
})

test('semanal: conta semanas com a meta, e a atual incompleta não quebra', () => {
  const twice = { target: 2, restDays: 0 }
  // Semanas de 28/02 (2 vezes), 21/02 (3 vezes) e a atual com 1 vez.
  expect(streak(twice, back(0, 4, 5, 10, 11, 12), today, 0)).toBe(2)
  expect(streak(twice, back(0, 1, 4, 5, 10, 11), today, 0)).toBe(3)
  expect(streak(twice, back(0, 4, 10, 11), today, 0)).toBe(0)
})

test('virada do ano e melhor sequência', () => {
  const around = new Set(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'])
  expect(streak({ target: 7, restDays: 0 }, around, '2027-01-02', 0)).toBe(4)
  expect(bestStreak({ target: 7, restDays: 0 }, new Set([...around, ...back(0, 1)]), 0)).toBe(4)
  expect(bestStreak({ target: 2, restDays: 0 }, back(0, 1, 4, 5, 10, 11), 0)).toBe(3)
  expect(bestStreak(daily, new Set(), 0)).toBe(0)
})

test('marcar, desmarcar e marcar de novo deixa um registro só, e o XP acompanha', async () => {
  const habit = await createItem('habit', { name: 'Ler', color: 'amber', target: 7, restDays: 1, since: today })
  await markHabit(habit.id, today, true)
  await markHabit(habit.id, today, true)
  expect(xpByDay(await readRecords()).get(today)).toBe(5)
  await markHabit(habit.id, today, false)
  expect(xpByDay(await readRecords()).get(today)).toBeUndefined()
  await markHabit(habit.id, today, true)
  expect(await listItems('habitLog')).toHaveLength(1)
  expect(xpByDay(await readRecords()).get(today)).toBe(5)
})

const at = (day: string, hour = 15) => new Date(`${day}T${String(hour).padStart(2, '0')}:00`).toISOString()
const records = (changes: Partial<Records>): Records => ({ tasks: [], habits: [], sessions: [], ...changes })

test('XP: 10 por tarefa, 5 por hábito, 1 a cada 2 minutos, até 100 por dia', () => {
  const list = records({ tasks: [at(today)], habits: [{ day: today, habit: 'a' }], sessions: [{ day: today, minutes: 25, type: 'focus' }, { day: today, minutes: 26, type: 'focus' }] })
  expect(xpByDay(list).get(today)).toBe(40)
  expect(xpByDay(records({ tasks: Array(30).fill(at(today)) })).get(today)).toBe(100)
})

test('níveis', () => {
  expect([0, 99, 100, 299, 300].map((xp) => levelOf(xp).level)).toEqual([1, 1, 2, 2, 3])
  expect(levelOf(150)).toEqual({ level: 2, done: 50, size: 200 })
})

test('missões: três diferentes por dia, iguais em qualquer aparelho, e mudam no dia seguinte', () => {
  const ids = (day: string) => missions(records({}), ['a'], day, 0).daily.map(({ id }) => id)
  expect(new Set(ids(today)).size).toBe(3)
  expect(ids(today)).toEqual(ids(today))
  expect(ids(today)).not.toEqual(ids(plusDays(today, 1)))
  expect(ids('2020-02-29')).toHaveLength(3)
  const done = Array.from({ length: 7 }, (_, i) => missions(records({ tasks: [at(plusDays(today, i), 9)] }), [], plusDays(today, i), 0)).flatMap(({ daily: list }) => list)
  expect(done.find(({ id }) => id === 'early')).toMatchObject({ value: 1, goal: 1 })
})

test('conquistas e retrospectiva', () => {
  const list = records({ tasks: [at(today), at('2027-02-10')], sessions: [{ day: today, minutes: 90, type: 'focus' }] })
  expect(achievements(list, 8, 1).filter(({ value, goal }) => value >= goal).map(({ id }) => id)).toEqual(['tasks-1', 'streak-7', 'study-1'])
  expect(summary(list, '2027-03-01', '2027-03-31')).toEqual({ tasks: 1, habits: 0, minutes: 90, xp: 55, activeDays: 1, best: { day: today, xp: 55 } })
  expect(summary(list, '2027-04-01', '2027-04-30')).toMatchObject({ tasks: 0, best: null })
})
