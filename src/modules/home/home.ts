import { differenceInCalendarDays, parseISO } from 'date-fns'
import { plusDays } from '../../shared/dates.ts'
import { listItems, updateItem, type Item } from '../../shared/db/items.ts'
import type { CalendarItem } from '../../shared/module.ts'
import { plain, plural } from '../../shared/text.ts'

/** Sem nenhuma vez anotada, a tarefa é para hoje. */
export const choreDue = ({ last, every }: Pick<Item<'chore'>, 'last' | 'every'>, today: string) => (last ? plusDays(last, every) : today)

/** A garantia termina em até 30 dias. */
export const endingSoon = (warranty: string | null, today: string) => warranty !== null && warranty >= today && warranty <= plusDays(today, 30)

export function bySection(items: Item<'shopping'>[]) {
  const sections = new Map<string, Item<'shopping'>[]>()
  for (const item of items) {
    const key = plain(item.section.trim())
    sections.set(key, [...(sections.get(key) ?? []), item])
  }
  return [...sections.values()]
    .map((list) => ({ name: list[0].section.trim(), items: list }))
    .toSorted((a, b) => Number(!a.name) - Number(!b.name) || a.name.localeCompare(b.name, 'pt-BR'))
}

export function tripText({ start, end }: Pick<Item<'trip'>, 'start' | 'end'>, today: string) {
  const distance = (day: string) => differenceInCalendarDays(parseISO(day), parseISO(today))
  if (today > end) return 'Já foi'
  if (today >= start) return `Dia ${1 - distance(start)} de ${distance(end) - distance(start) + 1}`
  return distance(start) === 1 ? 'Falta 1 dia' : `Faltam ${plural(distance(start), 'dia', 'dias')}`
}

export async function calendar(from: string, to: string): Promise<CalendarItem[]> {
  const inside = (day: string) => day >= from && day <= to
  const [trips, belongings] = await Promise.all([listItems('trip'), listItems('belonging')])
  const base = { time: null, color: 'amber' as const, label: 'Viagem' }
  return [
    ...trips.flatMap((trip) => {
      const link = `/casa?aba=viagens&abrir=${trip.id}`
      const ends = trip.start === trip.end ? [[trip.start, trip.name]] : [[trip.start, `${trip.name}: ida`], [trip.end, `${trip.name}: volta`]]
      return [
        ...ends.map(([day, title]) => ({ ...base, id: `${trip.id} ${day}`, day, title, to: link })),
        ...trip.plan.map(({ id, day, text }) => ({ ...base, id, day, title: text, to: link })),
      ].filter(({ day }) => inside(day))
    }),
    ...belongings.filter(({ warranty }) => warranty && inside(warranty)).map((item) => ({ ...base, id: item.id, day: item.warranty!, title: item.name, label: 'Fim da garantia', to: `/casa?aba=guardei&abrir=${item.id}` })),
  ]
}

/** Marca como feita hoje. Devolve como desfazer. */
export async function doChore({ id, last }: Item<'chore'>, today: string) {
  await updateItem<'chore'>(id, { last: today })
  return () => updateItem<'chore'>(id, { last })
}
