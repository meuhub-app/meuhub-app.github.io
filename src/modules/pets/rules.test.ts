import { expect, test } from 'vitest'
import { foodOf, stageOf, toGrow } from './rules.ts'

const at = (day: number) => `2027-03-${String(day).padStart(2, '0')}T12:00:00.000Z`

test('cresce com 10 e com 40 tarefas', () => {
  expect([0, 9, 10, 39, 40, 500].map(stageOf)).toEqual([0, 0, 1, 1, 2, 2])
  expect([0, 9, 10, 40].map(toGrow)).toEqual([10, 1, 30, null])
})

test('só contam as tarefas concluídas enquanto ele é o pet ativo', () => {
  const tasks = [1, 5, 6, 9].map((day) => ({ completedAt: at(day) }))
  expect(foodOf({ since: at(5), until: null, peak: 0 }, [...tasks, { completedAt: null }])).toBe(3)
  expect(foodOf({ since: at(5), until: at(9), peak: 0 }, tasks)).toBe(2)
})

test('desmarcar ou apagar tarefas antigas não faz o pet encolher', () => {
  expect(foodOf({ since: at(5), until: null, peak: 12 }, [])).toBe(12)
})
