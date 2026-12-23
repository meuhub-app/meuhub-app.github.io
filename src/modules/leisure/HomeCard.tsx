import { Clapperboard } from '../../shared/icons.tsx'
import { useItems } from '../../shared/db/items.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { plural } from '../../shared/text.ts'
import { progressText } from './leisure.ts'

export default function LeisureCard() {
  const list = useItems('media') ?? []
  const current = list.filter(({ status }) => status === 'doing').toSorted((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0]
  const want = list.filter(({ status }) => status === 'want').length
  return (
    <HomeCard to="/lazer" title="Lazer" icon={Clapperboard} color="violet" value={current?.title ?? (want > 0 ? 'O que assistir hoje?' : 'Monte sua lista')}>
      {(current && progressText(current)) || (want > 0 && plural(want, 'na lista', 'na lista'))}
    </HomeCard>
  )
}
