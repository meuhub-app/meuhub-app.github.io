import { expect, test } from 'vitest'
import { makeIcs } from './ics.ts'

test('evento com hora, dia inteiro, vírgula e linha comprida', () => {
  const text = makeIcs(
    [
      { id: 'a b', day: '2027-03-09', time: '23:45', title: 'Prova, com; sinais', label: 'Prova' },
      { id: 'c', day: '2027-12-31', time: null, title: 'ção'.repeat(60), label: 'Evento' },
    ],
    new Date('2027-03-01T12:00:00.000Z'),
  )
  const plain = text.replaceAll('\r\n ', '')
  expect(plain).toContain('UID:a-b-2027-03-09@meu-hub')
  expect(plain).toContain('DTSTAMP:20270301T120000Z')
  expect(plain).toContain('DTSTART:20270309T234500\r\nDTEND:20270310T001500')
  expect(plain).toContain('SUMMARY:Prova: Prova\\, com\\; sinais')
  expect(plain).toContain('DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101')
  expect(plain).toContain('ção'.repeat(60))
  for (const line of text.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
})
