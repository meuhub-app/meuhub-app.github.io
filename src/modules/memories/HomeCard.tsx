import { Hourglass } from '../../shared/icons.tsx'
import { formatDay, useToday } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { plural } from '../../shared/text.ts'
import { isSealed } from './memories.ts'

export default function MemoriesCard() {
  const today = useToday()
  const memories = useItems('memory') ?? []
  const capsules = useItems('capsule') ?? []
  const opens = capsules.find(({ openDay }) => openDay === today)
  const next = capsules.filter((capsule) => isSealed(capsule, today)).toSorted((a, b) => (a.openDay < b.openDay ? -1 : 1))[0]
  // Neste mesmo dia, em outro ano.
  const past = memories.find(({ day }) => day.slice(5) === today.slice(5) && day < today)
  return (
    <HomeCard
      to={opens ? '/lembrancas?aba=capsulas' : '/lembrancas'}
      title="Lembranças"
      icon={Hourglass}
      color="violet"
      value={opens ? 'Uma cápsula abre hoje' : (past?.title ?? (memories.length > 0 ? plural(memories.length, 'lembrança', 'lembranças') : 'Guarde a primeira'))}
    >
      {opens ? opens.title : past ? `Neste dia, em ${past.day.slice(0, 4)}` : next && `Próxima cápsula: ${formatDay(next.openDay, today)}`}
    </HomeCard>
  )
}
