import { expect, test } from 'vitest'
import { newTask, type Task } from '../../shared/db/db.ts'
import { countOpen, doneSince, dueText, filterTasks, nextDays, nextMonday, splitDay, type ViewId } from './views.ts'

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

test('feitas nos últimos 7 dias: hoje e os 6 dias antes, a mais recente primeiro', () => {
  const done = (title: string, day: number) => newTask(title, { status: 'done', completedAt: at(day, 1) })
  const list = [done('dia 2', 2), done('dia 3', 3), done('dia 9', 9), newTask('aberta')]
  expect(doneSince(list, '2027-03-03', today).map((task) => task.title)).toEqual(['dia 9', 'dia 3'])
})

test.each([
  ['2027-03-09', '2027-03-15'], // terça
  ['2027-03-14', '2027-03-15'], // domingo
  ['2027-03-15', '2027-03-22'], // segunda
])('de %s, a segunda que vem é %s', (from, monday) => {
  expect(nextMonday(from)).toBe(monday)
})

test('Linha do dia: sem hora primeiro, depois pela hora, separando o que já passou', () => {
  const split = (now: string) => splitDay(filterTasks(tasks, 'hoje', today), today, now).map((part) => part.map(({ title }) => title))
  const untimed = ['hoje sem hora, alta', 'hoje sem hora', 'feita hoje cedo']
  expect(split('12:00')).toEqual([[...untimed, 'hoje 9h'], ['hoje 14h']])
  expect(split('14:00')).toEqual([[...untimed, 'hoje 9h', 'hoje 14h'], []])
  expect(split('08:00')).toEqual([untimed, ['hoje 9h', 'hoje 14h']])
})

test('Linha do dia: a hora de uma tarefa de outro dia não conta', () => {
  const priority = newTask('prova amanhã', { dueDate: '2027-03-10', dueTime: '23:00', priorityDay: today })
  expect(splitDay([priority], today, '12:00')).toEqual([[priority], []])
})

test('O prazo não repete o que já está ao lado da tarefa', () => {
  const timed = newTask('hoje 14h', { dueDate: today, dueTime: '14:00' })
  const tomorrow = newTask('amanhã 8h', { dueDate: '2027-03-10', dueTime: '08:00' })
  const late = newTask('ontem', { dueDate: '2027-03-08' })
  expect(dueText(timed, today)).toBe('hoje, 14:00')
  expect(dueText(timed, today, '14:00')).toBe('')
  expect(dueText(newTask('hoje', { dueDate: today }), today, '')).toBe('')
  expect(dueText(tomorrow, today, 'qua')).toBe('às 08:00')
  // Prioridade do dia com prazo em outro dia: a data aparece.
  expect(dueText(tomorrow, today, '')).toBe('amanhã, 08:00')
  expect(dueText(late, today)).toBe('Atrasada: ontem')
  expect(dueText({ ...late, status: 'done' }, today)).toBe('ontem')
  expect(dueText(newTask('sem prazo'), today)).toBe('')
})
