import { Cake } from '../../shared/icons.tsx'
import { formatDay, plusDays, useToday } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { plural } from '../../shared/text.ts'
import { nextBirthday } from './people.ts'

export default function PeopleCard() {
  const today = useToday()
  const people = useItems('person') ?? []
  const late = (useItems('loan') ?? []).filter(({ due, returned }) => !returned && due !== null && due <= plusDays(today, 1)).length
  const next = people
    .filter(({ birthday }) => birthday)
    .map(({ name, birthday }) => ({ name, day: nextBirthday(birthday!, today) }))
    .toSorted((a, b) => (a.day < b.day ? -1 : 1))[0]
  return (
    <HomeCard to="/pessoas" title="Pessoas" icon={Cake} color="pink" value={next ? next.name : 'Anote um aniversário'}>
      {late > 0 ? plural(late, 'devolução para agora', 'devoluções para agora') : next && `Aniversário: ${formatDay(next.day, today)}`}
    </HomeCard>
  )
}
