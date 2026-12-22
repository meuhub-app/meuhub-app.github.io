import { plusDays } from '../../shared/dates.ts'
import { eraseItem, listItems, putItem, updateItem, type Item } from '../../shared/db/items.ts'
import { derivedId } from '../../shared/ids.ts'
import type { CalendarItem, Reminder } from '../../shared/module.ts'

export const healthDefaults = { waterGoal: 2000 }
export const SETTINGS_KEY = 'health'

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))

/** Dormir às 23:00 e acordar às 6:30 atravessa a meia-noite: são 7 h 30, e não um número negativo. */
export function sleepMinutes({ start, end }: Pick<Item<'sleep'>, 'start' | 'end'>) {
  const minutes = minutesOf(end) - minutesOf(start)
  return minutes > 0 ? minutes : minutes + 1440
}

export const formatHours = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60}` : ''}`)
export const formatLiters = (ml: number) => `${(ml / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} L`

export async function markMedicine(medicineId: string, day: string, time: string, taken: boolean) {
  const id = await derivedId(`medicine ${medicineId} ${day} ${time}`)
  if (taken) await putItem(id, 'medicineLog', { day, time }, medicineId)
  else await eraseItem(id)
}

/** Guarda quais passos da rotina foram feitos naquele dia. No dia seguinte, ela começa limpa. */
export async function markStep(routineId: string, day: string, done: string[]) {
  const id = await derivedId(`routine ${routineId} ${day}`)
  if (done.length > 0) await putItem(id, 'routineLog', { day, done }, routineId)
  else await eraseItem(id)
}

/** Os remédios em uso como eventos diários, para o calendário do celular tocar o aviso. */
export function medicineEvents(medicines: Item<'medicine'>[], today: string) {
  return medicines
    .filter(({ active }) => active)
    .flatMap(({ id, name, dose, times }) => times.map((time) => ({ id: `${id} ${time.replace(':', '')}`, day: today, time, title: [name, dose].filter(Boolean).join(', '), label: 'Remédio', repeats: 'daily' as const })))
}

/** Vale até o fim do dia, ou até marcar que tomou. */
export async function reminders(day: string): Promise<Reminder[]> {
  const [medicines, logs] = await Promise.all([listItems('medicine'), listItems('medicineLog')])
  return medicineEvents(medicines, day)
    .filter(({ id, time }) => !logs.some((log) => log.day === day && log.time === time && id.startsWith(log.parentId!)))
    .map(({ id, time, title, label }) => ({ id, time, title, label, to: '/saude?aba=cuidados', before: 0, after: 1440 }))
}

export function lastNights(nights: Item<'sleep'>[], today: string, amount: number) {
  return Array.from({ length: amount }, (_, i) => plusDays(today, i - amount + 1)).map((day) => ({
    day,
    // Um cochilo no mesmo dia soma.
    minutes: nights.filter((night) => night.day === day).reduce((sum, night) => sum + sleepMinutes(night), 0),
  }))
}

export async function calendar(from: string, to: string): Promise<CalendarItem[]> {
  return (await listItems('appointment'))
    .filter(({ day }) => day >= from && day <= to)
    .map((item) => ({
      id: item.id,
      day: item.day,
      time: item.time,
      title: item.title,
      label: 'Consulta',
      color: 'cyan',
      to: `/saude?aba=cuidados&abrir=${item.id}`,
      move: async (day, time) => {
        await updateItem<'appointment'>(item.id, { day, ...(time && { time }) })
        return () => updateItem<'appointment'>(item.id, { day: item.day, time: item.time })
      },
    }))
}
