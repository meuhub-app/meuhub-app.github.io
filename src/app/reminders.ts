import type { AppModule, CalendarItem, Reminder } from '../shared/module.ts'

/** Ligado neste aparelho? A permissão é de cada aparelho, por isso não entra no backup. */
export const NOTICES = 'notices'
export const QUIET = 'notices-quiet'
/** O que já virou notificação hoje, e o que a pessoa já dispensou. */
export const SENT = 'notices-sent'
export const DISMISSED = 'notices-dismissed'
export const usualQuiet = ['22:00', '07:00']

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))

/** De 22:00 a 07:00 passa pela meia-noite. Começo igual ao fim: sem silêncio. */
export function isQuiet(time: string, [from, to]: string[]) {
  return from <= to ? time >= from && time < to : time >= from || time < to
}

/** Compromisso: de 10 minutos antes até meia hora depois. */
export function fromCalendar(items: CalendarItem[], day: string): Reminder[] {
  return items.filter((item) => item.day === day && item.time && !item.done && !item.silent).map(({ id, time, title, label, to }) => ({ id, time: time!, title, label, to, before: 10, after: 30 }))
}

export function dueReminders(list: Reminder[], time: string) {
  const now = minutesOf(time)
  return list.filter((item) => now >= minutesOf(item.time) - item.before && now <= minutesOf(item.time) + item.after)
}

/** Guarda o dia junto: o mesmo remédio avisa de novo amanhã. Sem espaços, que separam a lista guardada. */
export const markOf = ({ id }: Reminder, day: string) => `${day}/${id.replace(/\s/g, '-')}`
export const addMarks = (list: string[], marks: string[], day: string) => [...new Set([...list.filter((mark) => mark.startsWith(day)), ...marks])]

export type Source = (day: string) => Promise<Reminder[]>

/** Separado da leitura: a consulta ao vivo do banco para de acompanhar mudanças se esperar um `import`. */
export function loadSources(modules: AppModule[]): Promise<Source[]> {
  return Promise.all(
    modules.flatMap(({ calendar, reminders }): Promise<Source>[] => [
      ...(calendar ? [calendar().then((source) => async (day: string) => fromCalendar(await source.calendar(day, day), day))] : []),
      ...(reminders ? [reminders().then((source) => source.reminders)] : []),
    ]),
  )
}

export async function readReminders(sources: Source[], day: string) {
  return (await Promise.all(sources.map((source) => source(day)))).flat().toSorted((a, b) => (a.time < b.time ? -1 : 1))
}

/** Notificação do sistema. No Android, só o service worker pode mostrar. */
export async function showNotification({ title, label, time, to }: Reminder, tag: string) {
  const options = { body: `${label}, ${time}`, tag, icon: 'icon-192.png', lang: 'pt-BR', data: { to } }
  const worker = await navigator.serviceWorker?.getRegistration()
  if (worker) return worker.showNotification(title, options)
  new Notification(title, options)
}
