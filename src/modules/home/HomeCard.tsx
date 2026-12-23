import { HousePlug } from '../../shared/icons.tsx'
import { useToday } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { plural } from '../../shared/text.ts'
import { choreDue, tripText } from './home.ts'

export default function HouseholdCard() {
  const today = useToday()
  const chores = (useItems('chore') ?? []).filter((chore) => choreDue(chore, today) <= today)
  const missing = (useItems('shopping') ?? []).filter(({ bought }) => !bought).length
  const trip = (useItems('trip') ?? []).filter(({ end }) => end >= today).toSorted((a, b) => (a.start < b.start ? -1 : 1))[0]
  return (
    <HomeCard to={chores.length === 0 && missing > 0 ? '/casa?aba=compras' : '/casa'} title="Casa e viagens" icon={HousePlug} color="amber" value={chores[0]?.name ?? (missing > 0 ? plural(missing, 'item para comprar', 'itens para comprar') : trip?.name ?? 'Tudo em ordem')}>
      {chores.length > 1 ? `e mais ${chores.length - 1} em casa` : trip && (chores.length > 0 || missing > 0 ? `${trip.name}: ${tripText(trip, today).toLowerCase()}` : tripText(trip, today))}
    </HomeCard>
  )
}
