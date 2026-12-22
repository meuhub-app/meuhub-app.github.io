import { expect, test } from 'vitest'
import { kinds } from '../../shared/db/kinds.ts'
import { samples } from '../../shared/db/samples.ts'
import { byYear, isSealed, mapLink } from './memories.ts'

test('a cápsula abre no dia escolhido, e a busca não conta o segredo', () => {
  expect([isSealed({ openDay: '2027-03-10' }, '2027-03-09'), isSealed({ openDay: '2027-03-09' }, '2027-03-09')]).toEqual([true, false])
  expect('text' in kinds.capsule).toBe(false)
  expect((kinds.capsule.path as (item: unknown) => string)({ ...samples.capsule, id: 'x' })).not.toContain('abrir')
})

test('linha do tempo por ano', () => {
  expect(byYear([{ day: '2025-05-01' }, { day: '2027-01-01' }, { day: '2025-12-31' }])).toEqual([['2027', [{ day: '2027-01-01' }]], ['2025', [{ day: '2025-12-31' }, { day: '2025-05-01' }]]])
})

test('endereço do mapa', () => {
  expect(mapLink({ name: 'Praia & Sol', country: 'Brasil' })).toBe('https://www.openstreetmap.org/search?query=Praia%20%26%20Sol%2C%20Brasil')
})
