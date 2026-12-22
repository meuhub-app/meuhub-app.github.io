import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db } from '../../shared/db/db.ts'
import { createItem, listItems, updateItem } from '../../shared/db/items.ts'
import { samples } from '../../shared/db/samples.ts'
import { moveToTrash } from '../../shared/db/trash.ts'
import { budgetLevel, byCategory, launchDue, monthlyCents, otherMonth, readSpending, savingPlan, understandSpending, type Transaction } from './money.ts'

beforeEach(() => Promise.all([db.items.clear(), db.tombstones.clear()]))
const today = '2027-03-09'

test('entende a frase de gasto', () => {
  const read = (text: string) => readSpending(text, today, ['Lanche', 'Presente de Natal'])
  expect(read('gastei 12,50 lanche')).toEqual({ type: 'out', cents: 1250, category: 'Lanche', day: today, note: '' })
  expect(read('Gastei R$ 1.234,56 no lanchê com a turma ontem')).toEqual({ type: 'out', cents: 123456, category: 'Lanche', day: '2027-03-08', note: 'com a turma' })
  expect(read('paguei 30 reais presente de natal da Bia')).toMatchObject({ cents: 3000, category: 'Presente de Natal', note: 'da Bia' })
  expect(read('recebi 50 mesada')).toMatchObject({ type: 'in', cents: 5000, category: 'Mesada' })
  expect(read('gastei 20 realengo')).toMatchObject({ cents: 2000, category: 'Realengo' })
  expect(read('gastei 5')).toMatchObject({ category: 'Outros' })
})

test('o que não é gasto continua sendo tarefa', async () => {
  for (const text of ['gastei muito tempo', 'comprar lanche 12,50', 'gastei 0 lanche', 'recebi o livro']) expect(await understandSpending(text, today)).toBeNull()
})

test('orçamento avisa em 80% e em 100%', () => {
  expect([7999, 8000, 9999, 10000, 12000].map((spent) => budgetLevel(spent, 10000))).toEqual(['ok', 'near', 'near', 'over', 'over'])
})

test('categoria não se divide por acento ou maiúscula', () => {
  const list = [['Lanche', 100], ['lanche', 250], ['Jogos', 300]].map(([category, cents]) => ({ category, cents }) as Transaction)
  expect(byCategory(list)).toEqual([{ category: 'Lanche', cents: 350 }, { category: 'Jogos', cents: 300 }])
})

test('objetivo: quanto falta e quanto por semana', () => {
  expect(savingPlan({ target: 30000, saved: 5000, day: '2027-04-06' }, today)).toEqual({ missing: 25000, weekly: 6250 })
  expect(savingPlan({ target: 10000, saved: 0, day: '2027-03-30' }, today).weekly).toBe(3334)
  expect(savingPlan({ target: 10000, saved: 0, day: '2027-01-01' }, today).weekly).toBe(10000)
  expect(savingPlan({ target: 100, saved: 200, day: '2027-04-06' }, today)).toEqual({ missing: 0, weekly: null })
})

test('contas em valor por mês, e troca de mês', () => {
  const cost = (unit: 'day' | 'week' | 'month' | 'year', every = 1, weekdays: number[] = []) => monthlyCents({ cents: 1200, repeat: { unit, every, weekdays, anchor: today } })
  expect([cost('month'), cost('month', 3), cost('year'), cost('week', 1, [1, 3])]).toEqual([1200, 400, 100, 10400])
  expect([otherMonth('2027-01', -1), otherMonth('2027-12', 1)]).toEqual(['2026-12', '2028-01'])
})

test('conta que se repete: lança uma vez só, e respeita o que a pessoa mudou', async () => {
  const bill = await createItem('recurring', { ...samples.recurring, repeat: { unit: 'month', every: 1, weekdays: [], anchor: '2027-01-31' } })
  await Promise.all([launchDue(today), launchDue(today)])
  const days = async () => (await listItems('transaction')).map(({ day }) => day).toSorted()
  expect(await days()).toEqual(['2027-01-31', '2027-02-28'])

  // Apagado pela pessoa: não volta. Data da conta mudada: o passado não é lançado de novo.
  await moveToTrash((await listItems('transaction')).find(({ day }) => day === '2027-01-31')!.id)
  await updateItem<'recurring'>(bill.id, { repeat: { unit: 'month', every: 1, weekdays: [], anchor: '2027-01-05' }, until: '2027-05-01' })
  await launchDue(today)
  expect(await days()).toEqual(['2027-02-28'])
  await launchDue('2027-07-01')
  expect(await days()).toEqual(['2027-02-28', '2027-04-05'])

  // Excluir a conta não apaga o que já foi gasto.
  await moveToTrash(bill.id)
  expect(await days()).toHaveLength(2)
})
