import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db } from '../../shared/db/db.ts'
import { createItem } from '../../shared/db/items.ts'
import { samples } from '../../shared/db/samples.ts'
import { absences, average, needed, roundUp, schoolDefaults, yearResult } from './grades.ts'
import { calendar, classesOn, nextSchoolDay, plannedClasses, saveSchool, understandAssessment } from './school.ts'

beforeEach(() => db.items.clear())
const work = (weight: number, grade: number | null, term = 1) => ({ weight, grade, term })
const rules = { method: 'weighted' as const, max: 10, pass: 6 }

test('exemplo do SPEC: P1 peso 4 com 5,0 e P2 peso 6 pendente precisa de 6,7', () => {
  expect(needed([work(4, 5), work(6, null)], rules)).toEqual({ state: 'needs', needed: 6.7, most: 10 })
})

test('nota não lançada não é zero', () => {
  expect(average([work(4, 5), work(6, null)], 'weighted')).toBe(5)
  expect(average([work(1, null)], 'simple')).toBeNull()
  expect(average([work(4, 0), work(6, 10)], 'weighted')).toBe(6)
})

test('os três jeitos de calcular a média', () => {
  const list = [work(1, 4), work(3, 8)]
  expect(average(list, 'simple')).toBe(6)
  expect(average(list, 'weighted')).toBe(7)
  expect(average(list, 'sum')).toBe(12)
})

test('já passou, não dá mais, e tudo lançado', () => {
  expect(needed([work(8, 10), work(2, null)], rules)).toEqual({ state: 'passed' })
  expect(needed([work(8, 1), work(2, null)], rules)).toMatchObject({ state: 'impossible', most: 10 })
  expect(needed([work(1, 6)], rules)).toEqual({ state: 'closed', passed: true })
  expect(needed([work(1, 5.9)], rules)).toEqual({ state: 'closed', passed: false })
  expect(needed([], rules)).toBeNull()
  // 0,1 + 0,2 no computador não é exatamente 0,3: a conta não pode reprovar por isso.
  expect(needed([work(1, 0.1), work(1, 0.2)], { method: 'sum', max: 10, pass: 0.3 })).toEqual({ state: 'closed', passed: true })
})

test('soma de pontos: faltam pontos, e o máximo é o que ainda vale nota', () => {
  const list = [work(30, 20), work(30, null), work(40, null)]
  expect(needed(list, { method: 'sum', max: 100, pass: 60 })).toEqual({ state: 'needs', needed: 40, most: 70 })
})

test('arredonda sempre para cima, sem subir por causa de ruído', () => {
  expect([6.61, 6.6, 6.600000000001, 7].map(roundUp)).toEqual([6.7, 6.6, 6.6, 7])
})

test('ano: junta os períodos e diz quanto falta nos que não têm nota', () => {
  const list = [work(1, 5, 1), work(1, 7, 2)]
  expect(yearResult(list, schoolDefaults)).toMatchObject({ average: 6, left: 2, neededPerTerm: 6 })
  expect(yearResult(list, { ...schoolDefaults, termWeights: ['1', '1', '2', '2'] })).toMatchObject({ average: 6, neededPerTerm: 6 })
  expect(yearResult([work(1, 3, 1)], { ...schoolDefaults, terms: 2 })).toMatchObject({ average: 3, neededPerTerm: 9 })
  expect(yearResult([], schoolDefaults)).toMatchObject({ average: null, neededPerTerm: null })
})

test('faltas: avisa em 75% do limite', () => {
  expect(absences(80, 25, 14)).toEqual({ limit: 20, left: 6, level: 'ok' })
  expect(absences(80, 25, 15)).toEqual({ limit: 20, left: 5, level: 'warning' })
  expect(absences(80, 25, 20)).toEqual({ limit: 20, left: 0, level: 'warning' })
  expect(absences(80, 25, 21).level).toBe('over')
  expect(absences(0, 25, 0).level).toBe('ok')
})

async function sampleSchool() {
  const subject = await createItem('subject', { ...samples.subject, name: 'História' })
  const slot = await createItem('classSlot', { weekday: 1, start: '07:30', end: '08:20', room: '' }, { parentId: subject.id })
  return { subject, slot }
}

test('aulas do dia, próximo dia de aula e total previsto', async () => {
  const { subject, slot } = await sampleSchool()
  // 08/03/2027 é uma segunda-feira.
  expect(classesOn('2027-03-08', [slot], schoolDefaults)).toEqual([slot])
  expect(classesOn('2027-03-08', [slot], { ...schoolDefaults, start: '2027-03-09' })).toEqual([])
  expect(nextSchoolDay('2027-03-08', [slot], schoolDefaults)?.day).toBe('2027-03-15')
  expect(plannedClasses(subject, [slot], schoolDefaults)).toBe(40)
  expect(plannedClasses(subject, [slot], { ...schoolDefaults, start: '2027-03-01', end: '2027-03-31' })).toBe(5)
  expect(plannedClasses({ ...subject, plannedClasses: 33 }, [slot], schoolDefaults)).toBe(33)
})

test('calendário junta aulas e provas', async () => {
  const { subject } = await sampleSchool()
  await createItem('assessment', { ...samples.assessment, title: 'P1', day: '2027-03-09', grade: null }, { parentId: subject.id })
  const items = await calendar('2027-03-08', '2027-03-14')
  expect(items.map(({ day, title, label }) => `${day} ${label} ${title}`)).toEqual(['2027-03-09 Prova P1, História', '2027-03-08 Aula História'])
})

test('a frase "prova de história sexta" vira prova só quando a matéria existe', async () => {
  expect(await understandAssessment('prova de história sexta', '2027-03-09')).toBeNull()
  const { subject } = await sampleSchool()
  await saveSchool({ currentTerm: 2 })
  expect(await understandAssessment('prova de historia sexta', '2027-03-09')).toMatchObject({ title: 'Prova de historia', type: 'exam', parentId: subject.id, day: '2027-03-12', term: 2 })
  expect(await understandAssessment('trabalho de História 15/04', '2027-03-09')).toMatchObject({ type: 'work', day: '2027-04-15' })
  expect(await understandAssessment('comprar prova de história', '2027-03-09')).toBeNull()
})
