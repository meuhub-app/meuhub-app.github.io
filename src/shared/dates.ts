import { addDays, differenceInCalendarDays, format, parseISO, startOfWeek } from 'date-fns'
import { useEffect, useState } from 'react'

// Data de calendário é sempre texto AAAA-MM-DD, no horário local.
const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' })
const shortWeekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
const short = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })
const shortWithYear = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' })

/** O dia local de um momento. Sem argumento, hoje. */
export function dayOf(moment: Date | string = new Date()) {
  return format(moment, 'yyyy-MM-dd')
}

export function plusDays(day: string, amount: number) {
  return dayOf(addDays(parseISO(day), amount))
}

/** O primeiro dia da semana daquele dia. */
export function weekOf(day: string, weekStartsOn: 0 | 1) {
  return dayOf(startOfWeek(parseISO(day), { weekStartsOn }))
}

/** "hoje", "amanhã", "sexta-feira" (até 6 dias) ou "12 de mar.". */
export function formatDay(day: string, today: string) {
  const date = parseISO(day)
  const distance = differenceInCalendarDays(date, parseISO(today))
  if (distance === 0) return 'hoje'
  if (distance === 1) return 'amanhã'
  if (distance === -1) return 'ontem'
  if (distance > 1 && distance < 7) return weekday.format(date)
  return (day.slice(0, 4) === today.slice(0, 4) ? short : shortWithYear).format(date)
}

/** Para caber em uma coluna estreita: "qua" (até 6 dias à frente) ou "25/12". Vazio se for de outro ano. */
export function shortDay(day: string, today: string) {
  const date = parseISO(day)
  const distance = differenceInCalendarDays(date, parseISO(today))
  if (distance >= 0 && distance < 7) return shortWeekday.format(date).replace('.', '')
  return day.slice(0, 4) === today.slice(0, 4) ? format(date, 'dd/MM') : ''
}

/** O dia de hoje, que muda sozinho se o app ficar aberto na virada do dia. */
export function useToday() {
  return useClock('yyyy-MM-dd')
}

/** O momento atual no formato pedido. A tela só se refaz quando o texto muda. */
export function useClock(pattern: string) {
  const [text, setText] = useState(() => format(new Date(), pattern))
  useEffect(() => {
    const check = () => setText(format(new Date(), pattern))
    const timer = setInterval(check, 30_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [pattern])
  return text
}
