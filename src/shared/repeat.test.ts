import { expect, test } from 'vitest'
import type { Repeat } from './db/db.ts'
import { datesBetween, nextDate, repeatText } from './repeat.ts'

const repeat = (unit: Repeat['unit'], anchor: string, every = 1, weekdays: number[] = []): Repeat => ({
  unit,
  every,
  weekdays,
  anchor,
})
/** As próximas `count` datas, cada uma concluída no próprio dia. */
function sequence(rule: Repeat, count: number) {
  const dates = [rule.anchor]
  while (dates.length <= count) dates.push(nextDate(rule, dates.at(-1)!))
  return dates.slice(1)
}

test('diária, e a cada 3 dias', () => {
  expect(sequence(repeat('day', '2026-12-30'), 3)).toEqual(['2026-12-31', '2027-01-01', '2027-01-02'])
  expect(sequence(repeat('day', '2027-02-26', 3), 2)).toEqual(['2027-03-01', '2027-03-04'])
})

test('atrasada: pula para a primeira data futura, sem perder o ritmo', () => {
  expect(nextDate(repeat('day', '2027-03-06'), '2027-03-09')).toBe('2027-03-10')
  expect(nextDate(repeat('day', '2027-03-01', 3), '2027-03-09')).toBe('2027-03-10')
  expect(nextDate(repeat('week', '2027-03-01', 1, [1]), '2027-03-10')).toBe('2027-03-15')
  expect(nextDate(repeat('month', '2026-01-31'), '2027-03-09')).toBe('2027-03-31')
})

test('semanal em vários dias, e a cada 2 semanas', () => {
  // 01/03/2027 é uma segunda-feira.
  expect(sequence(repeat('week', '2027-03-01', 1, [1, 5]), 3)).toEqual(['2027-03-05', '2027-03-08', '2027-03-12'])
  expect(sequence(repeat('week', '2027-03-01', 2, [1, 5]), 4)).toEqual([
    '2027-03-05',
    '2027-03-15',
    '2027-03-19',
    '2027-03-29',
  ])
  expect(sequence(repeat('week', '2027-03-01'), 1)).toEqual(['2027-03-08'])
})

test('mensal no dia 31 cai no último dia do mês curto e volta ao 31', () => {
  expect(sequence(repeat('month', '2027-01-31'), 4)).toEqual(['2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31'])
  expect(sequence(repeat('month', '2027-12-31', 2), 2)).toEqual(['2028-02-29', '2028-04-30'])
})

test('anual em 29/02 aparece em 28/02 nos anos comuns', () => {
  expect(sequence(repeat('year', '2028-02-29'), 4)).toEqual(['2029-02-28', '2030-02-28', '2031-02-28', '2032-02-29'])
})

test.each([
  [repeat('day', '2027-03-01'), 'Todo dia'],
  [repeat('day', '2027-03-01', 2), 'A cada 2 dias'],
  [repeat('week', '2027-03-01', 1, [5, 1]), 'Toda semana: seg. e sex.'],
  [repeat('week', '2027-03-01', 2), 'A cada 2 semanas: seg.'],
  [repeat('month', '2027-01-31'), 'Todo mês, dia 31'],
  [repeat('month', '2027-01-31', 3), 'A cada 3 meses, dia 31'],
  [repeat('year', '2028-02-29'), 'Todo ano, 29 de fev.'],
])('explica a repetição em palavras (%#)', (rule, text) => {
  expect(repeatText(rule)).toBe(text)
})

test('todas as datas entre dois dias, com os limites incluídos', () => {
  expect(datesBetween(repeat('week', '2027-03-01', 1, [1, 3]), '2027-03-01', '2027-03-10')).toEqual(['2027-03-01', '2027-03-03', '2027-03-08', '2027-03-10'])
  expect(datesBetween(repeat('month', '2027-01-31'), '2027-02-28', '2027-03-31')).toEqual(['2027-02-28', '2027-03-31'])
  expect(datesBetween(repeat('day', '2027-03-05'), '2027-03-01', '2027-03-06')).toEqual(['2027-03-05', '2027-03-06'])
  expect(datesBetween(repeat('year', '2027-05-10'), '2027-01-01', '2027-02-01')).toEqual([])
})
