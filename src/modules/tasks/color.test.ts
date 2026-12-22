import { expect, test } from 'vitest'
import { newTask } from '../../shared/db/db.ts'
import { colorOf, taskColor } from './color.ts'

test('a cor não muda, e é a mesma na lista inteira e em todas as cópias de uma repetição', () => {
  const [first, copy] = [newTask('Tomar remédio'), newTask('Tomar remédio')]
  expect(taskColor(first)).toBe(colorOf(first.id))
  expect(taskColor({ ...copy, seriesId: first.id })).toBe(taskColor(first))
  expect(taskColor({ ...first, listId: 'escola' })).toBe(taskColor({ ...copy, listId: 'escola' }))
})

test('todas as cores são usadas', () => {
  expect(new Set(Array.from({ length: 200 }, () => taskColor(newTask('x')))).size).toBe(5)
})
