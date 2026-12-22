import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db } from '../../shared/db/db.ts'
import { listItems } from '../../shared/db/items.ts'
import { moveToTrash } from '../../shared/db/trash.ts'
import { decode, readCsv } from './csv.ts'
import { makePlan } from './plan.ts'
import { nextPhase, pause, pomodoroDefaults, recordFocus, remaining, settle, type Timer } from './pomodoro.ts'
import { newMemory, returnsIn, review, type Answer } from './srs.ts'
import { essayTotal, fitScores, formatMinutes, minutesBySubject, minutesByWeek, percentByArea } from './study.ts'

beforeEach(() => db.items.clear())
const today = '2027-03-09'
const run = (...list: Answer[]) => list.reduce((memory, answer) => review(memory, answer, today), newMemory(today))

test('cartão novo: Errei na mesma sessão, Difícil e Bom em 1 dia, Fácil em 4', () => {
  expect(run('again')).toEqual({ due: today, interval: 0, ease: 2.5, reps: 0 })
  expect(run('hard')).toMatchObject({ due: '2027-03-10', interval: 1 })
  expect(run('good')).toMatchObject({ due: '2027-03-10', interval: 1, ease: 2.5 })
  expect(run('easy')).toMatchObject({ due: '2027-03-13', interval: 4 })
})

test('segundo Bom = 6 dias; depois, intervalo vezes facilidade', () => {
  expect(run('good', 'good').interval).toBe(6)
  expect(run('good', 'good', 'good')).toMatchObject({ interval: 15, ease: 2.5, reps: 3 })
})

test('o intervalo usa a facilidade atual, e só depois ela muda', () => {
  expect(run('good', 'good', 'hard')).toMatchObject({ interval: 7, ease: 2.35 })
  expect(run('good', 'good', 'easy')).toMatchObject({ interval: 20, ease: 2.65 })
})

test('errar zera as repetições e tira 0,20 da facilidade, uma vez só', () => {
  const missed = run('good', 'good', 'again')
  expect(missed).toEqual({ due: today, interval: 0, ease: 2.3, reps: 0 })
  expect(review(missed, 'again', today).ease).toBe(2.3)
  expect(review(missed, 'good', today).interval).toBe(1)
})

test('a facilidade nunca passa de 1,3 para baixo, e Fácil nunca volta antes de Bom', () => {
  const hard = run('good', ...Array<Answer>(12).fill('hard'))
  expect(hard.ease).toBe(1.3)
  const second = run('good')
  expect(review(second, 'easy', today).interval).toBeGreaterThan(review(second, 'good', today).interval)
})

test('diz quando o cartão volta', () => {
  expect(returnsIn(run('again'), today)).toBe('nesta sessão')
  expect(returnsIn(run('good'), today)).toBe('1 dia')
  expect(returnsIn({ ...newMemory(today), due: '2027-06-07' }, today)).toBe('3 meses')
})

test('CSV: separadores, aspas, quebra de linha dentro da célula e cabeçalho', () => {
  expect(readCsv('Frente;Verso\n2 + 2;4\n\nsem verso;\n"a; ""b""";"linha 1\nlinha 2"')).toEqual({
    cards: [
      { front: '2 + 2', back: '4' },
      { front: 'a; "b"', back: 'linha 1\nlinha 2' },
    ],
    skipped: 1,
  })
  expect(readCsv('\uFEFFhouse,casa\r\ndog,cachorro').cards).toHaveLength(2)
  expect(readCsv('1,5 litro\t1500 ml').cards).toEqual([{ front: '1,5 litro', back: '1500 ml' }])
  expect(readCsv('').cards).toEqual([])
  expect(decode(new Uint8Array([0x63, 0xe3, 0x6f]).buffer)).toBe('cão')
  expect(decode(new TextEncoder().encode('cão').buffer)).toBe('cão')
})

const exam = (id: string, day: string, amount: number, done = 0) => ({
  id,
  title: id,
  day,
  parentId: null,
  grade: null,
  contents: Array.from({ length: amount }, (_, i) => ({ id: `${id}${i}`, title: `${id}${i}`, done: i < done })),
})
const text = ({ days }: ReturnType<typeof makePlan>) => days.map(({ day, items }) => `${day.slice(8)}: ${items.map(({ content }) => content.id).join(' ')}`)

test('plano: espalha até a véspera e pula o que já foi estudado', () => {
  expect(text(makePlan([exam('a', '2027-03-15', 3)], today, 2))).toEqual(['09: a0', '11: a1', '13: a2'])
  expect(text(makePlan([exam('a', '2027-03-15', 3, 2)], today, 2))).toEqual(['09: a2'])
})

test('plano: se atrasar, redistribui; se não couber, avisa', () => {
  expect(text(makePlan([exam('a', '2027-03-15', 3)], '2027-03-13', 2))).toEqual(['13: a0 a1', '14: a2'])
  const late = makePlan([exam('a', '2027-03-15', 5)], '2027-03-14', 2)
  expect(late.days[0].items).toHaveLength(2)
  expect(late.left).toHaveLength(3)
})

test('plano: duas provas dividem os dias, e a mais próxima vem antes', () => {
  const plan = makePlan([exam('b', '2027-03-12', 3), exam('a', '2027-03-11', 2)], today, 2)
  expect(plan.left).toEqual([])
  expect(plan.days.every(({ items }) => items.length <= 2)).toBe(true)
  expect(makePlan([exam('a', today, 1)], today, 2).days).toHaveLength(1)
  expect(makePlan([exam('a', '2027-03-08', 1)], today, 2).days).toEqual([])
})

const start = new Date(2027, 2, 9, 23, 50).getTime()
const timer: Timer = { phase: 'focus', start, minutes: 25, subject: null, round: 0, pausedAt: null, paused: 0 }
const at = (minutes: number) => start + minutes * 60_000

test('pomodoro: conta pelo horário de início, com pausa', () => {
  expect(remaining(timer, at(10))).toBe(15 * 60_000)
  const stopped = pause(timer, at(10))
  expect(remaining(stopped, at(40))).toBe(15 * 60_000)
  expect(remaining(pause(stopped, at(40)), at(45))).toBe(10 * 60_000)
})

test('pomodoro: pausa longa depois de 4 focos', () => {
  expect(nextPhase({ phase: 'focus', round: 0 }, { rounds: 4 })).toEqual({ phase: 'short', round: 1 })
  expect(nextPhase({ phase: 'focus', round: 3 }, { rounds: 4 })).toEqual({ phase: 'long', round: 4 })
  expect(nextPhase({ phase: 'long', round: 4 }, { rounds: 4 })).toEqual({ phase: 'focus', round: 0 })
})

test('pomodoro: reaberto horas depois conta só o combinado, uma vez, no dia em que começou', async () => {
  expect(await recordFocus(timer, at(600))).toBe(25)
  await recordFocus(timer, at(601))
  const sessions = await listItems('session')
  expect(sessions).toHaveLength(1)
  expect(sessions[0]).toMatchObject({ minutes: 25, day: '2027-03-09' })
  await moveToTrash(sessions[0].id)
  await recordFocus(timer, at(602))
  expect(await listItems('session')).toEqual([])
  expect(await recordFocus({ ...timer, start: start + 1 }, at(0.5))).toBe(0)
})

test('pomodoro: acabou o tempo, a próxima fase fica pronta e parada', async () => {
  expect(await settle(timer, pomodoroDefaults, at(24))).toBeNull()
  expect(await settle(timer, pomodoroDefaults, at(25))).toEqual({ phase: 'short', start: 0, minutes: 5, subject: null, round: 1, pausedAt: null, paused: 0 })
  expect(await listItems('session')).toHaveLength(1)
})

test('horas por semana e por matéria', () => {
  const session = (day: string, minutes: number, parentId: string | null = null) => ({ day, minutes, parentId })
  // 09/03/2027 é uma terça; a semana começa no domingo, 07/03.
  const list = [session('2027-03-06', 10), session('2027-03-07', 20, 'h'), session('2027-03-09', 30, 'h')]
  expect(minutesByWeek(list, today, 2, 0).map(({ from, minutes }) => [from, minutes])).toEqual([['2027-02-28', 10], ['2027-03-07', 50]])
  expect(minutesBySubject(list, [{ id: 'h', name: 'História' }])).toEqual([{ name: 'História', minutes: 50 }, { name: 'Sem matéria', minutes: 10 }])
  expect([5, 60, 95].map(formatMinutes)).toEqual(['5 min', '1 h', '1 h 35 min'])
})

test('redação só tem total com todos os critérios, e o simulado soma por área', () => {
  expect(essayTotal({ scores: [120, null, 160, 80, 200] })).toBeNull()
  expect(essayTotal({ scores: [120, 120, 160, 80, 200] })).toBe(680)
  expect(fitScores('enem', [7])).toEqual([null, null, null, null, null])
  expect(fitScores('enem', [120, null, 90, 200, 0])).toEqual([120, null, null, 200, 0])
  expect(fitScores('single', [120, 120, 120, 120, 120])).toEqual([null])
  expect(fitScores('single', [8.5])).toEqual([8.5])
  const areas = (right: number) => ({ areas: [{ name: 'Matemática', right, total: 45 }, { name: 'Linguagens', right: 0, total: 0 }] })
  expect(percentByArea([areas(30), areas(15)])).toEqual([{ name: 'Matemática', right: 45, total: 90, percent: 50 }])
})
