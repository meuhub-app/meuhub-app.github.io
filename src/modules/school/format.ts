import { differenceInCalendarDays, parseISO } from 'date-fns'
import { formatNumber } from '../../shared/money.ts'
import type { absences, Needed, SchoolSettings } from './grades.ts'

export function termNames({ terms, termName }: Pick<SchoolSettings, 'terms' | 'termName'>) {
  return Array.from({ length: terms }, (_, i) => `${i + 1}º ${termName}`)
}

export const formatGrade = (grade: number | null) => (grade === null ? '-' : formatNumber(grade, 1))

export function neededText(result: Needed | null, sum: boolean) {
  if (!result) return 'Sem provas neste período'
  if (result.state === 'closed') return result.passed ? 'Fechado: passou' : 'Fechado: abaixo da média'
  if (result.state === 'passed') return 'Já atingiu a média'
  const value = formatGrade(result.needed)
  if (result.state === 'impossible') return sum ? `Faltam ${value} pontos, mas só restam ${formatGrade(result.most)}` : `Precisaria de ${value}: não dá mais neste período`
  return sum ? `Faltam ${value} de ${formatGrade(result.most)} pontos` : `Precisa tirar ${value}`
}

export function absenceText({ limit, left, level }: ReturnType<typeof absences>, missed: number) {
  if (limit === 0) return `${missed} ${missed === 1 ? 'falta' : 'faltas'}`
  if (level === 'over') return `Passou do limite: ${missed} de ${limit} faltas`
  return `${missed} de ${limit} faltas, ${left === 1 ? 'resta 1' : `restam ${left}`}`
}

/** "hoje", "amanhã", "em 5 dias". */
export function countdown(day: string, today: string) {
  const days = differenceInCalendarDays(parseISO(day), parseISO(today))
  if (days === 0) return 'hoje'
  if (days === 1) return 'amanhã'
  return days > 0 ? `em ${days} dias` : days === -1 ? 'ontem' : `há ${-days} dias`
}
