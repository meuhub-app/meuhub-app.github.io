import {
  addDays,
  addMonths,
  addYears,
  differenceInCalendarDays,
  differenceInCalendarMonths,
  differenceInCalendarWeeks,
  differenceInCalendarYears,
  getDay,
  parseISO,
} from 'date-fns'
import { sha256 } from '../../shared/backup/export.ts'
import { newTask, type Repeat, type Task } from '../../shared/db/db.ts'
import { dayOf } from '../../shared/dates.ts'

export const MAX_EVERY = 999

const steps = {
  day: { add: addDays, distance: differenceInCalendarDays },
  month: { add: addMonths, distance: differenceInCalendarMonths },
  year: { add: addYears, distance: differenceInCalendarYears },
}

/** A primeira data da repetição depois de `after`. */
export function nextDate({ unit, every, weekdays, anchor }: Repeat, after: string) {
  const start = parseISO(anchor)
  if (unit === 'week') {
    const days = weekdays.length > 0 ? weekdays : [getDay(start)]
    let date = addDays(parseISO(after), 1)
    while (!days.includes(getDay(date)) || differenceInCalendarWeeks(date, start) % every !== 0) date = addDays(date, 1)
    return dayOf(date)
  }
  // Conta sempre a partir da âncora: 31/01 + 1 mês = 28/02, e + 2 meses = 31/03.
  const { add, distance } = steps[unit]
  let times = Math.max(1, Math.floor(distance(parseISO(after), start) / every))
  while (dayOf(add(start, times * every)) <= after) times++
  return dayOf(add(start, times * every))
}

/** A próxima cópia de uma tarefa que se repete. */
export async function nextOccurrence(task: Task, repeat: Repeat, today: string) {
  const { title, description, dueDate, dueTime, priority, listId, tags, favorite } = task
  const next = nextDate(repeat, dueDate && dueDate > today ? dueDate : today)
  const seriesId = task.seriesId ?? task.id
  return newTask(title, {
    id: await occurrenceId(seriesId, next),
    description,
    dueDate: next,
    dueTime,
    priority,
    listId,
    tags,
    favorite,
    subtasks: task.subtasks.map((part) => ({ ...part, done: false })),
    repeat,
    seriesId,
  })
}

/** Sempre o mesmo id para a mesma data: concluir em dois aparelhos não duplica a próxima ao mesclar. */
async function occurrenceId(seriesId: string, date: string) {
  const hash = await sha256(new TextEncoder().encode(`${seriesId} ${date}`))
  const [a, b, c, d, e] = [[0, 8], [8, 12], [13, 16], [17, 20], [20, 32]].map(([from, to]) => hash.slice(from, to))
  return `${a}-${b}-8${c}-a${d}-${e}`
}

const weekdayName = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
const dayAndMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })
const andList = new Intl.ListFormat('pt-BR')
const units = {
  day: { one: 'Todo dia', many: 'dias' },
  week: { one: 'Toda semana', many: 'semanas' },
  month: { one: 'Todo mês', many: 'meses' },
  year: { one: 'Todo ano', many: 'anos' },
}

/** "seg.", "ter."... 0 é domingo. */
export function shortWeekday(day: number) {
  return weekdayName.format(new Date(2027, 0, 3 + day)) // 03/01/2027 é um domingo.
}

export function repeatText({ unit, every, weekdays, anchor }: Repeat) {
  const start = parseISO(anchor)
  const base = every === 1 ? units[unit].one : `A cada ${every} ${units[unit].many}`
  if (unit === 'day') return base
  if (unit === 'month') return `${base}, dia ${start.getDate()}`
  if (unit === 'year') return `${base}, ${dayAndMonth.format(start)}`
  const days = weekdays.length > 0 ? weekdays.toSorted((a, b) => a - b) : [getDay(start)]
  return `${base}: ${andList.format(days.map(shortWeekday))}`
}
