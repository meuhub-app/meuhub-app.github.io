import { startOfWeek } from 'date-fns'
import { dayOf, plusDays } from '../../shared/dates.ts'
import type { Item } from '../../shared/db/items.ts'
import { formatNumber } from '../../shared/money.ts'

type Session = Pick<Item<'session'>, 'day' | 'minutes' | 'parentId'>
export type Essay = Item<'essay'>
export type Mock = Item<'mock'>

export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return hours === 0 ? `${rest} min` : rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}

/** Minutos das últimas semanas, a atual por último. */
export function minutesByWeek(sessions: Session[], today: string, weeks: number, weekStartsOn: 0 | 1) {
  const current = dayOf(startOfWeek(new Date(`${today}T12:00`), { weekStartsOn }))
  return Array.from({ length: weeks }, (_, i) => {
    const from = plusDays(current, (i - weeks + 1) * 7)
    const to = plusDays(from, 6)
    return { from, to, minutes: total(sessions.filter(({ day }) => day >= from && day <= to)) }
  })
}

export const total = (sessions: Pick<Session, 'minutes'>[]) => sessions.reduce((sum, { minutes }) => sum + minutes, 0)

export function minutesBySubject(sessions: Session[], subjects: { id: string; name: string }[]) {
  const names = new Map(subjects.map(({ id, name }) => [id, name]))
  const sums = new Map<string, number>()
  for (const { parentId, minutes } of sessions) {
    const name = names.get(parentId ?? '') ?? 'Sem matéria'
    sums.set(name, (sums.get(name) ?? 0) + minutes)
  }
  return [...sums].map(([name, minutes]) => ({ name, minutes })).toSorted((a, b) => b.minutes - a.minutes)
}

export const enemCriteria = ['Norma-padrão', 'Tema e repertório', 'Argumentos', 'Coesão', 'Proposta de intervenção']
export const enemAreas = ['Linguagens', 'Ciências Humanas', 'Ciências da Natureza', 'Matemática']

/** Nula enquanto faltar algum critério: metade das notas não é uma nota. */
export function essayTotal({ scores }: Pick<Essay, 'scores'>) {
  return scores.length > 0 && scores.every((score) => score !== null) ? scores.reduce<number>((sum, score) => sum + score!, 0) : null
}

/** Um valor por critério. Trocar o jeito de corrigir não aproveita uma nota que não vale no outro. */
export function fitScores(criteria: Essay['criteria'], scores: Essay['scores']) {
  if (criteria === 'single') return [scores.length === 1 ? scores[0] : null]
  return enemCriteria.map((_, i) => (scores.length === 5 && scores[i] !== null && scores[i] <= 200 && scores[i] % 40 === 0 ? scores[i] : null))
}

export const formatScore = (essay: Pick<Essay, 'scores' | 'criteria'>) => {
  const score = essayTotal(essay)
  return score === null ? 'sem nota' : essay.criteria === 'enem' ? `${score} de 1000` : formatNumber(score, 1)
}

export function percentByArea(mocks: Pick<Mock, 'areas'>[]) {
  const sums = new Map<string, { right: number; total: number }>()
  for (const { name, right, total: questions } of mocks.flatMap(({ areas }) => areas)) {
    const sum = sums.get(name) ?? { right: 0, total: 0 }
    sums.set(name, { right: sum.right + right, total: sum.total + questions })
  }
  return [...sums].filter(([, sum]) => sum.total > 0).map(([name, sum]) => ({ name, ...sum, percent: Math.round((sum.right / sum.total) * 100) }))
}
