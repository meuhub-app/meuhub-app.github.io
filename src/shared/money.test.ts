import { expect, test } from 'vitest'
import { formatNumber, parseMoney, parseNumber, splitMoney } from './money.ts'

test.each([
  ['12,50', 1250], ['12,5', 1250], ['12', 1200], ['12.50', 1250], ['1.234,56', 123456], ['1.234', 123400],
  ['R$ 0,99', 99], ['0', 0], ['12,555', null], ['doze', null], ['', null], ['-5', null], ['1,2,3', null],
])('lê dinheiro: %s', (text, cents) => {
  expect(parseMoney(text)).toBe(cents)
})

test('dividir não perde nenhum centavo', () => {
  expect(splitMoney(10000, 3)).toEqual([3334, 3333, 3333])
  for (const [cents, people] of [[1, 3], [9999, 7], [0, 2]]) {
    expect(splitMoney(cents, people).reduce((a, b) => a + b)).toBe(cents)
  }
})

test('lê e escreve números com vírgula', () => {
  expect(parseNumber('7,5')).toBe(7.5)
  expect(parseNumber('sete')).toBeNull()
  expect(formatNumber(6.666)).toBe('6,67')
})
