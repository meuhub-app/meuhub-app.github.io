import { GraduationCap } from '../../shared/icons.tsx'
import { useClock, useToday } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { countdown } from './format.ts'
import { classesOn, useSchool } from './school.ts'

/** A aula de agora ou a próxima de hoje, e a contagem para a próxima prova. */
export default function SchoolCard() {
  const today = useToday()
  const now = useClock('HH:mm')
  const settings = useSchool()
  const slots = useItems('classSlot') ?? []
  const subjects = useItems('subject') ?? []
  const next = useItems('assessment')
    ?.filter(({ day, grade }) => day >= today && grade === null)
    .toSorted((a, b) => (a.day < b.day ? -1 : 1))[0]
  const classes = settings ? classesOn(today, slots, settings) : []
  const current = classes.find(({ end }) => end > now)
  const name = subjects.find(({ id }) => id === current?.parentId)?.name
  const value = current ? `${current.start <= now ? 'Agora' : current.start} ${name}` : classes.length > 0 ? 'Aulas de hoje terminaram' : subjects.length > 0 ? 'Sem aula hoje' : 'Monte sua grade'
  return (
    <HomeCard to="/escola" title="Escola" icon={GraduationCap} color="amber" value={value}>
      {next ? `${next.title}: ${countdown(next.day, today)}` : 'Nenhuma prova marcada'}
    </HomeCard>
  )
}
