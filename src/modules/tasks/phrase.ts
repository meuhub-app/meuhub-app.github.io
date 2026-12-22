import { getDay, isValid, parseISO } from 'date-fns'
import type { Task } from '../../shared/db/db.ts'
import { plusDays } from '../../shared/dates.ts'

export type PhraseFields = Pick<Task, 'title' | 'dueDate' | 'dueTime' | 'priority' | 'tags'>

const weekdays = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']
const priorities = { alta: 'high', media: 'medium', baixa: 'low' } as const

/** Trecho que não é pedaço de outra palavra, junto com a preposição antes dele. */
const word = (pattern: string) =>
  new RegExp(String.raw`(?<![\p{L}\d#!/])(?:(?:para|pra|até|ate|em|na|no|de|dia|às|as) )?(?:${pattern})(?![\p{L}\d/])`, 'iu')

const tag = /(?<!\S)#([\p{L}\d_-]+)/gu
const priority = /(?<!\S)!(alta|m[ée]dia|baixa)(?!\S)/iu
const time = word('(\\d{1,2})(?:h(\\d{2})?|:(\\d{2}))')
const afterTomorrow = word('depois de amanh[ãa]')
const near = word('(hoje|amanh[ãa])')
const calendar = word('(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}|\\d{2}))?')
const clearWeekday = word('(ter[çc]a|s[áa]bado|domingo|(?:segunda|quarta|quinta|sexta)(?=-feira))(?:-feira)?')
// "segunda" também é ordem ("segunda prova"): só vale como dia no fim da frase ou depois de "na", "até"...
const finalWeekday = /(?<![\p{L}\d])(?:(?:para|pra|até|ate|na|de) )?(segunda|quarta|quinta|sexta)\s*$/iu
const weekdayAfterWord = /(?<![\p{L}\d])(?:para|pra|até|ate|na) (segunda|quarta|quinta|sexta)(?![\p{L}\d-])/iu

/** Entende prazo, hora, prioridade e etiquetas. O que não reconhece continua no título. */
export function parsePhrase(text: string, today: string): PhraseFields {
  let rest = text

  /** Tira da frase o primeiro trecho que `read` consegue entender. */
  function take<T>(pattern: RegExp, read: (match: RegExpMatchArray) => T | null): T | null {
    const match = rest.match(pattern)
    const value = match && read(match)
    if (!match || value === null) return null
    rest = `${rest.slice(0, match.index)} ${rest.slice(match.index! + match[0].length)}`
    return value
  }

  const tags = [...rest.matchAll(tag)].map(([, name]) => name)
  rest = rest.replace(tag, ' ')
  const level = take(priority, ([, name]) => priorities[plain(name) as keyof typeof priorities])
  const dueTime = take(time, ([, hour, minute = '00', other = minute]) =>
    Number(hour) < 24 && Number(other) < 60 ? `${hour.padStart(2, '0')}:${other}` : null,
  )
  const weekday = ([, name]: RegExpMatchArray) => nextWeekday(weekdays.indexOf(plain(name)), today)
  const dueDate =
    take(afterTomorrow, () => plusDays(today, 2)) ??
    take(near, ([, name]) => (plain(name) === 'hoje' ? today : plusDays(today, 1))) ??
    take(calendar, ([, day, month, year]) => calendarDate(day, month, year, today)) ??
    take(clearWeekday, weekday) ??
    take(finalWeekday, weekday) ??
    take(weekdayAfterWord, weekday)

  const title = rest.replace(/\s+/g, ' ').trim() || text.trim()
  // Hora sem data vale para hoje.
  return { title, dueDate: dueDate ?? (dueTime ? today : null), dueTime, priority: level, tags }
}

function plain(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** O próprio dia da semana de hoje cai na semana que vem. */
function nextWeekday(weekday: number, today: string) {
  return plusDays(today, (weekday - getDay(parseISO(today)) + 6) % 7 + 1)
}

/** Sem ano, a próxima vez que a data acontece. */
function calendarDate(day: string, month: string, year: string | undefined, today: string) {
  const inYear = (full: number) => {
    const date = `${full}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
    return isValid(parseISO(date)) ? date : null
  }
  if (year) return inYear(year.length === 2 ? 2000 + Number(year) : Number(year))
  const thisYear = Number(today.slice(0, 4))
  // Até 8 anos: é o maior intervalo entre dois 29/02.
  for (let ahead = 0; ahead <= 8; ahead++) {
    const date = inYear(thisYear + ahead)
    if (date && date >= today) return date
  }
  return null
}
