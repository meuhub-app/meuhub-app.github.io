import { expect, test } from 'vitest'
import { parsePhrase } from './phrase.ts'

const today = '2027-03-09' // terça-feira
const nothing = { dueDate: null, dueTime: null, priority: null, tags: [] }

test.each([
  // Exemplos do SPEC.
  ['comprar cartolina amanhã', { title: 'comprar cartolina', dueDate: '2027-03-10' }],
  [
    'entregar relatório 15/04 14h !alta #escola',
    { title: 'entregar relatório', dueDate: '2027-04-15', dueTime: '14:00', priority: 'high', tags: ['escola'] },
  ],
  // Datas.
  ['ligar hoje', { title: 'ligar', dueDate: today }],
  ['ligar AMANHA', { title: 'ligar', dueDate: '2027-03-10' }],
  ['ligar depois de amanhã', { title: 'ligar', dueDate: '2027-03-11' }],
  ['estudar para sexta', { title: 'estudar', dueDate: '2027-03-12' }],
  ['estudar terça', { title: 'estudar', dueDate: '2027-03-16' }],
  ['sábado lavar o tênis', { title: 'lavar o tênis', dueDate: '2027-03-13' }],
  ['entregar na segunda-feira 9h30', { title: 'entregar', dueDate: '2027-03-15', dueTime: '09:30' }],
  ['pagar 09/03', { title: 'pagar', dueDate: today }],
  ['pagar 08/03', { title: 'pagar', dueDate: '2028-03-08' }],
  ['pagar 5/1/2029', { title: 'pagar', dueDate: '2029-01-05' }],
  ['pagar até 05/01/29', { title: 'pagar', dueDate: '2029-01-05' }],
  ['festa 29/02', { title: 'festa', dueDate: '2028-02-29' }],
  // Hora sozinha é hoje.
  ['ligar às 18:05', { title: 'ligar', dueDate: today, dueTime: '18:05' }],
  // Prioridade e etiquetas.
  ['ler !média #livro #férias', { title: 'ler', priority: 'medium', tags: ['livro', 'férias'] }],
  ['ler !baixa', { title: 'ler', priority: 'low' }],
])('"%s"', (text, expected) => {
  expect(parsePhrase(text, today)).toEqual({ ...nothing, ...expected })
})

test.each([
  'comprar pão',
  'segunda prova de química', // "segunda" aqui é a ordem, não o dia.
  'pagar 31/02',
  'pagar 45/13',
  'chegar 25h',
  'gritar !muito',
  'C# e 50% #',
  'amanhãzinha',
])('não inventa: "%s" fica como está', (text) => {
  expect(parsePhrase(text, today)).toEqual({ ...nothing, title: text })
})

test('se só tem a data, o texto original vira o título', () => {
  expect(parsePhrase(' amanhã ', today)).toEqual({ ...nothing, title: 'amanhã', dueDate: '2027-03-10' })
  expect(parsePhrase('   ', today)).toEqual({ ...nothing, title: '' })
})

test('só a primeira data vale; a outra fica no título', () => {
  expect(parsePhrase('remarcar 10/04 para 12/04', today)).toMatchObject({ title: 'remarcar para 12/04', dueDate: '2027-04-10' })
})
