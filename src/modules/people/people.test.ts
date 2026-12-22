import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db } from '../../shared/db/db.ts'
import { createItem } from '../../shared/db/items.ts'
import { samples } from '../../shared/db/samples.ts'
import { makeIcs } from '../../shared/ics.ts'
import { ageOn, birthdayEvents, calendar, hangoutText, nextBirthday, splitText } from './people.ts'

beforeEach(() => db.items.clear())
const today = '2027-03-09'
const money = (text: string) => text.replaceAll('\u00a0', ' ')

test('próximo aniversário, com 29/02 e ano desconhecido', () => {
  expect(nextBirthday('2008-03-09', today)).toBe(today)
  expect(nextBirthday('2008-03-08', today)).toBe('2028-03-08')
  expect(nextBirthday('2008-02-29', '2027-01-01')).toBe('2027-02-28')
  expect(nextBirthday('2008-02-29', today)).toBe('2028-02-29')
  // Sem saber o ano, a pessoa pode ter escolhido um ano à frente.
  expect(nextBirthday('2031-05-10', today)).toBe('2027-05-10')
  expect(ageOn({ birthday: '2008-02-29', yearKnown: true }, '2027-02-28')).toBe(19)
  expect(ageOn({ birthday: '2008-02-29', yearKnown: false }, '2027-02-28')).toBeNull()
})

test('aniversários na agenda, todos os anos', async () => {
  const person = await createItem('person', samples.person)
  await createItem('loan', { ...samples.loan, due: '2027-02-10' })
  await createItem('loan', { ...samples.loan, due: '2027-02-11', returned: true })
  expect((await calendar('2027-02-01', '2028-03-01')).map(({ day, label }) => [day, label])).toEqual([['2027-02-28', 'Aniversário'], ['2028-02-29', 'Aniversário'], ['2027-02-10', 'Devolução']])
  expect(makeIcs(birthdayEvents([person], today))).toContain('RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1')
})

test('rolê: divide o custo sem perder centavo', () => {
  expect(money(splitText(10000, 3))).toBe('R$ 33,34 para 1 pessoa e R$ 33,33 para 2 pessoas')
  expect(money(splitText(10000, 4))).toBe('R$ 25,00 para cada')
  const option = { id: 'a', name: 'Boliche', cents: 9000, votes: 0 }
  const hangout = { title: 'Sábado', day: '2027-03-13', people: ['Bia', 'Leo'], options: [option], chosen: null, notes: '' } as unknown as Parameters<typeof hangoutText>[0]
  expect(money(hangoutText(hangout, today))).toBe('Sábado, sábado\nOpções:\n- Boliche: R$ 90,00, R$ 30,00 para cada\nQuem vai: eu, Bia, Leo')
  expect(money(hangoutText({ ...hangout, chosen: 'a' }, today))).toContain('Escolhido: Boliche')
})
