import { formatDay, plusDays } from '../../shared/dates.ts'
import type { Repeat } from '../../shared/db/db.ts'
import { listItems, updateItem, type Item } from '../../shared/db/items.ts'
import type { CalendarItem } from '../../shared/module.ts'
import { formatMoney, splitMoney } from '../../shared/money.ts'
import { datesBetween, nextDate } from '../../shared/repeat.ts'
import { plural } from '../../shared/text.ts'

/** Conta a partir de 2000, que é bissexto: 29/02 vira 28/02 nos anos comuns, e o ano digitado não atrapalha. */
const yearly = (birthday: string): Repeat => ({ unit: 'year', every: 1, weekdays: [], anchor: `2000${birthday.slice(4)}` })

export const nextBirthday = (birthday: string, today: string) => nextDate(yearly(birthday), plusDays(today, -1))

/** Quantos anos a pessoa faz naquele dia. Nulo se o ano em que nasceu não é conhecido. */
export function ageOn({ birthday, yearKnown }: Pick<Item<'person'>, 'birthday' | 'yearKnown'>, day: string) {
  return birthday && yearKnown ? Number(day.slice(0, 4)) - Number(birthday.slice(0, 4)) : null
}

export function birthdayEvents(people: Item<'person'>[], today: string) {
  return people
    .filter(({ birthday }) => birthday)
    .map(({ id, name, birthday }) => ({ id, day: nextBirthday(birthday!, today), time: null, title: name, label: 'Aniversário', repeats: 'yearly' as const, leapDay: birthday!.endsWith('-02-29') }))
}

/** "R$ 33,34 para 1 pessoa e R$ 33,33 para 2 pessoas": nenhum centavo some. */
export function splitText(cents: number, people: number) {
  const parts = splitMoney(cents, people)
  const more = parts.filter((part) => part === parts[0]).length
  if (more === people) return `${formatMoney(parts[0])} para cada`
  return `${formatMoney(parts[0])} para ${plural(more, 'pessoa', 'pessoas')} e ${formatMoney(parts.at(-1)!)} para ${plural(people - more, 'pessoa', 'pessoas')}`
}

export function hangoutText({ title, day, people, options, chosen, notes }: Item<'hangout'>, today: string) {
  const line = ({ name, cents }: { name: string; cents: number }) => `${name}${cents > 0 ? `: ${formatMoney(cents)}, ${splitText(cents, people.length + 1)}` : ''}`
  const picked = options.find(({ id }) => id === chosen)
  return [
    `${title}${day ? `, ${formatDay(day, today)}` : ''}`,
    ...(picked ? [`Escolhido: ${line(picked)}`] : options.length > 0 ? ['Opções:', ...options.map((option) => `- ${line(option)}`)] : []),
    ...(people.length > 0 ? [`Quem vai: eu, ${people.join(', ')}`] : []),
    ...(notes ? [notes] : []),
  ].join('\n')
}

export async function calendar(from: string, to: string): Promise<CalendarItem[]> {
  const [people, loans, hangouts] = await Promise.all([listItems('person'), listItems('loan'), listItems('hangout')])
  const base = { time: null, color: 'pink' as const }
  return [
    ...people.flatMap((person) =>
      (person.birthday ? datesBetween(yearly(person.birthday), from, to) : []).map((day) => ({ ...base, id: `${person.id} ${day}`, day, title: person.name, label: 'Aniversário', to: `/pessoas?abrir=${person.id}` })),
    ),
    ...loans
      .filter(({ due, returned }) => due && !returned && due >= from && due <= to)
      .map((loan) => ({ ...base, id: loan.id, day: loan.due!, title: `${loan.what} (${loan.who})`, label: 'Devolução', to: `/pessoas?aba=emprestimos&abrir=${loan.id}` })),
    ...hangouts
      .filter(({ day }) => day && day >= from && day <= to)
      .map((hangout) => ({
        ...base,
        id: hangout.id,
        day: hangout.day!,
        title: hangout.title,
        label: 'Rolê',
        to: `/pessoas?aba=roles&abrir=${hangout.id}`,
        move: async (day: string) => {
          await updateItem<'hangout'>(hangout.id, { day })
          return () => updateItem<'hangout'>(hangout.id, { day: hangout.day })
        },
      })),
  ]
}
