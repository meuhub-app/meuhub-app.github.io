import { expect, test } from 'vitest'
import { splitMessage } from './received.ts'

test('mensagem curta vira a frase, sem descrição', () => {
  expect(splitMessage('  levar cartolina sexta 8h ')).toEqual({ phrase: 'levar cartolina sexta 8h', description: '' })
  expect(splitMessage('')).toEqual({ phrase: '', description: '' })
})

test('várias linhas: a primeira é a frase, e tudo fica na descrição', () => {
  const text = 'Trabalho de história\r\n- capa\n- fontes'
  expect(splitMessage(text)).toEqual({ phrase: 'Trabalho de história', description: 'Trabalho de história\n- capa\n- fontes' })
})

test('frase comprida é cortada em uma palavra inteira, e nada se perde', () => {
  const text = 'palavra '.repeat(40).trim()
  const { phrase, description } = splitMessage(text)
  expect(phrase).toMatch(/palavra\.\.\.$/)
  expect(phrase.length).toBeLessThanOrEqual(123)
  expect(description).toBe(text)
  expect(splitMessage('x'.repeat(9000)).description.length).toBe(5000)
})
