import { addMinutes, format, parseISO } from 'date-fns'
import { plusDays } from './dates.ts'
import type { CalendarItem } from './module.ts'

/**
 * Arquivo .ics, que os calendários do celular e do PC abrem. Quem toca o aviso é o calendário:
 * um app web fechado não consegue tocar alarme na hora certa.
 */
export function makeIcs(items: (Pick<CalendarItem, 'id' | 'day' | 'time' | 'end' | 'title' | 'label'> & { repeats?: 'daily' | 'yearly'; leapDay?: boolean })[], now = new Date()) {
  const stamp = `${now.toISOString().replace(/[-:]|\.\d+/g, '')}`
  const events = items.flatMap(({ id, day, time, end, title, label, repeats, leapDay }) => {
    const start = parseISO(`${day}T${time ?? '00:00'}`)
    const finish = end && time && end > time ? parseISO(`${day}T${end}`) : addMinutes(start, 30)
    return [
      'BEGIN:VEVENT',
      `UID:${id.replace(/\s/g, '-')}-${day}@meu-hub`,
      `DTSTAMP:${stamp}`,
      // Sem fuso: vale a hora local de quem abrir.
      time ? `DTSTART:${format(start, "yyyyMMdd'T'HHmmss")}` : `DTSTART;VALUE=DATE:${day.replaceAll('-', '')}`,
      time ? `DTEND:${format(finish, "yyyyMMdd'T'HHmmss")}` : `DTEND;VALUE=DATE:${plusDays(day, 1).replaceAll('-', '')}`,
      ...(repeats === 'daily' ? ['RRULE:FREQ=DAILY'] : []),
      // Quem nasceu em 29/02: o último dia de fevereiro existe em todos os anos.
      ...(repeats === 'yearly' ? [`RRULE:FREQ=YEARLY${leapDay ? ';BYMONTH=2;BYMONTHDAY=-1' : ''}`] : []),
      `SUMMARY:${escape(`${label}: ${title}`)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escape(title)}`,
      // Todo dia (remédio): na hora. Com hora: 30 minutos antes. Dia inteiro: às 18h da véspera.
      `TRIGGER:${repeats === 'daily' ? 'PT0M' : time ? '-PT30M' : '-PT6H'}`,
      'END:VALARM',
      'END:VEVENT',
    ]
  })
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Meu Hub//PT-BR', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n'
}

const escape = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')

/** A norma pede linhas de até 75 bytes; a continuação começa com um espaço. */
function fold(line: string) {
  const encoder = new TextEncoder()
  let result = ''
  let size = 0
  for (const letter of line) {
    const bytes = encoder.encode(letter).length
    if (size + bytes > 73) {
      result += '\r\n '
      size = 1
    }
    result += letter
    size += bytes
  }
  return result
}

export function downloadIcs(items: Parameters<typeof makeIcs>[0], name = 'meu-hub.ics') {
  const url = URL.createObjectURL(new Blob([makeIcs(items)], { type: 'text/calendar;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
