import { expect, test } from 'vitest'
import { newTask } from '../../shared/db/db.ts'
import { reason, suggestions } from './suggest.ts'

const today = '2027-03-09'

test('ordem: atrasadas por prioridade, depois hoje, depois o prazo mais perto, e sem prazo no fim', () => {
  const tasks = [
    newTask('sem prazo, alta', { priority: 'high' }),
    newTask('sexta, baixa', { dueDate: '2027-03-12', priority: 'low' }),
    newTask('sexta, alta', { dueDate: '2027-03-12', priority: 'high' }),
    newTask('amanhã', { dueDate: '2027-03-10' }),
    newTask('hoje 15h', { dueDate: today, dueTime: '15:00' }),
    newTask('hoje alta', { dueDate: today, priority: 'high' }),
    newTask('atrasada antiga, baixa', { dueDate: '2027-01-01', priority: 'low' }),
    newTask('atrasada ontem, alta', { dueDate: '2027-03-08', priority: 'high' }),
    newTask('feita', { dueDate: '2027-01-01', status: 'done', completedAt: '2027-03-09T12:00:00.000Z' }),
  ]
  expect(suggestions(tasks, today).map((task) => task.title)).toEqual([
    'atrasada ontem, alta',
    'atrasada antiga, baixa',
    'hoje alta',
    'hoje 15h',
    'amanhã',
    'sexta, alta',
    'sexta, baixa',
    'sem prazo, alta',
  ])
  expect(suggestions([], today)).toEqual([])
})

test.each([
  [{ dueDate: '2027-03-08', priority: 'high' as const }, true, 'Está atrasada desde ontem e tem prioridade alta.'],
  [{ dueDate: '2027-02-01' }, true, 'Está atrasada desde 1 de fev.'],
  [{ dueDate: today, dueTime: '15:00' }, true, 'É para hoje, às 15:00.'],
  [{ dueDate: '2027-03-12' }, true, 'Nada atrasado nem para hoje. O prazo mais perto é sexta-feira.'],
  [{ dueDate: '2027-03-12' }, false, 'O prazo desta é sexta-feira.'],
  [{}, true, 'Nenhuma tarefa com prazo está esperando. Esta não tem prazo.'],
  [{}, false, 'Esta não tem prazo.'],
])('explica o motivo (%#)', (fields, first, text) => {
  expect(reason(newTask('x', fields), today, first)).toBe(text)
})
