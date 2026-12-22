import { expect, test } from 'vitest'
import { newTask, type Task } from '../../shared/db/db.ts'
import { countOpen, filterTasks, nextDays, type ViewId } from './views.ts'

const today = '2027-03-09'
const at = (day: number, hour: number) => new Date(2027, 2, day, hour).toISOString()
const tasks = [
  newTask('sem prazo'),
  newTask('hoje sem hora', { dueDate: today, priority: 'low' }),
  newTask('hoje sem hora, alta', { dueDate: today, priority: 'high' }),
  newTask('hoje 14h', { dueDate: today, dueTime: '14:00' }),
  newTask('hoje 9h', { dueDate: today, dueTime: '09:00' }),
  newTask('depois de amanhã', { dueDate: '2027-03-11' }),
  newTask('amanhã', { dueDate: '2027-03-10' }),
  newTask('ontem', { dueDate: '2027-03-08' }),
  newTask('ano passado', { dueDate: '2026-12-31' }),
  newTask('feita hoje cedo', { dueDate: today, status: 'done', completedAt: at(9, 0) }),
  newTask('feita ontem às 23h', { dueDate: '2027-03-08', status: 'done', completedAt: at(8, 23) }),
]
const titles = (view: ViewId, list: Task[] = tasks) => filterTasks(list, view, today).map((task) => task.title)

test('Hoje: com hora primeiro, depois por prioridade; a concluída hoje continua à vista', () => {
  expect(titles('hoje')).toEqual(['hoje 9h', 'hoje 14h', 'hoje sem hora, alta', 'hoje sem hora', 'feita hoje cedo'])
})

test('Próximos e Atrasadas: da data mais antiga para a mais nova', () => {
  expect(titles('proximos')).toEqual(['amanhã', 'depois de amanhã'])
  expect(titles('atrasadas')).toEqual(['ano passado', 'ontem'])
})

test('Todas inclui as sem prazo e deixa de fora só as concluídas em outro dia', () => {
  expect(titles('todas')).toHaveLength(tasks.length - 1)
  expect(titles('todas')).toContain('sem prazo')
  expect(titles('todas')).not.toContain('feita ontem às 23h')
})

test('Concluídas: a mais recente primeiro', () => {
  expect(titles('concluidas')).toEqual(['feita hoje cedo', 'feita ontem às 23h'])
})

test('a contagem não inclui as concluídas', () => {
  expect(countOpen(tasks, 'hoje', today)).toBe(4)
  expect(countOpen(tasks, 'atrasadas', today)).toBe(2)
  expect(countOpen([], 'hoje', today)).toBe(0)
})

test('próximos 7 dias: de amanhã até o mesmo dia da semana que vem', () => {
  const list = ['2027-03-09', '2027-03-16', '2027-03-10', '2027-03-17'].map((dueDate) => newTask(dueDate, { dueDate }))
  expect(nextDays(list, today, 7).map((task) => task.title)).toEqual(['2027-03-10', '2027-03-16'])
})
