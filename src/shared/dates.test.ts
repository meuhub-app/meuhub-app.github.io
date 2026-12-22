import { expect, test } from 'vitest'
import { dayOf, formatDay, plusDays, shortDay } from './dates.ts'

test('o dia é o do horário local, mesmo perto da meia-noite', () => {
  expect(dayOf(new Date(2027, 2, 9, 0, 1))).toBe('2027-03-09')
  expect(dayOf(new Date(2027, 2, 9, 23, 59))).toBe('2027-03-09')
})

test('somar dias atravessa mês, ano e ano bissexto', () => {
  expect(plusDays('2027-02-28', 1)).toBe('2027-03-01')
  expect(plusDays('2028-02-28', 1)).toBe('2028-02-29')
  expect(plusDays('2026-12-31', 1)).toBe('2027-01-01')
  expect(plusDays('2027-01-01', -1)).toBe('2026-12-31')
})

test.each([
  ['2027-03-09', 'hoje'],
  ['2027-03-10', 'amanhã'],
  ['2027-03-08', 'ontem'],
  ['2027-03-12', 'sexta-feira'],
  ['2027-03-15', 'segunda-feira'],
  ['2027-03-16', '16 de mar.'],
  ['2027-03-07', '7 de mar.'],
  ['2028-01-02', '2 de jan. de 2028'],
])('terça, 09/03/2027: %s vira "%s"', (day, text) => {
  expect(formatDay(day, '2027-03-09')).toBe(text)
})

test.each([
  ['2027-03-09', 'ter'],
  ['2027-03-15', 'seg'],
  ['2027-03-16', '16/03'],
  ['2027-03-08', '08/03'],
  ['2028-01-02', ''],
])('terça, 09/03/2027: %s vira "%s" na coluna', (day, text) => {
  expect(shortDay(day, '2027-03-09')).toBe(text)
})
