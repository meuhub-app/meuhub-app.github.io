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
import type { Repeat } from './db/db.ts'
import { dayOf } from './dates.ts'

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

/** Todas as datas da repetição entre `from` e `to`, a primeira incluída. */
export function datesBetween(repeat: Repeat, from: string, to: string) {
  const dates: string[] = []
  // A âncora é sempre a primeira data; as outras vêm depois dela.
  if (repeat.anchor >= from && repeat.anchor <= to) dates.push(repeat.anchor)
  let date = nextDate(repeat, from > repeat.anchor ? dayOf(addDays(parseISO(from), -1)) : repeat.anchor)
  while (date <= to) {
    dates.push(date)
    date = nextDate(repeat, date)
  }
  return dates
}

/** A data nova dá o ritmo. Quem repetia só no dia da semana da data acompanha a mudança. */
export function moveRepeat(repeat: Repeat, day: string): Repeat {
  const [only, ...others] = repeat.weekdays
  const follows = others.length === 0 && only === getDay(parseISO(repeat.anchor))
  return { ...repeat, anchor: day, weekdays: follows ? [getDay(parseISO(day))] : repeat.weekdays }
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
