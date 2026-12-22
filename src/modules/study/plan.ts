import { differenceInCalendarDays, parseISO } from 'date-fns'
import { plusDays } from '../../shared/dates.ts'
import type { Item } from '../../shared/db/items.ts'

type Exam = Pick<Item<'assessment'>, 'id' | 'title' | 'day' | 'contents' | 'parentId' | 'grade'>
export interface Planned {
  exam: Exam
  content: Exam['contents'][number]
}
export interface Plan {
  days: { day: string; items: Planned[] }[]
  /** O que não cabe antes da prova com este ritmo. */
  left: Planned[]
}

/**
 * Espalha os conteúdos que faltam até a véspera de cada prova. É refeito a partir de hoje toda vez:
 * o que atrasou volta sozinho para os próximos dias.
 */
export function makePlan(exams: Exam[], today: string, perDay: number): Plan {
  const days = new Map<string, Planned[]>()
  const left: Planned[] = []
  const pending = exams
    .filter(({ day, grade }) => day >= today && grade === null)
    .toSorted((a, b) => (a.day < b.day ? -1 : 1))
    .map((exam) => ({ exam, contents: exam.contents.filter(({ done }) => !done) }))

  for (const { exam, contents } of pending) {
    // Prova hoje: ainda dá para estudar hoje. Nas outras, até a véspera.
    const total = Math.max(1, differenceInCalendarDays(parseISO(exam.day), parseISO(today)))
    contents.forEach((content, i) => {
      const ideal = Math.min(total - 1, Math.floor((i * total) / contents.length))
      const order = [...range(ideal, total), ...range(0, ideal).toReversed()]
      const free = order.map((ahead) => plusDays(today, ahead)).find((day) => (days.get(day)?.length ?? 0) < perDay)
      if (free) days.set(free, [...(days.get(free) ?? []), { exam, content }])
      else left.push({ exam, content })
    })
  }
  return { days: [...days].map(([day, items]) => ({ day, items })).toSorted((a, b) => (a.day < b.day ? -1 : 1)), left }
}

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i)
