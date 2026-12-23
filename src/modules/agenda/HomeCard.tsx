import { useLiveQuery } from 'dexie-react-hooks'
import { CalendarDays } from '../../shared/icons.tsx'
import { formatDay, plusDays, useClock } from '../../shared/dates.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { calendar } from './events.ts'
import { byTime } from './useCalendar.ts'

export default function AgendaCard() {
  const now = useClock('yyyy-MM-dd HH:mm')
  const today = now.slice(0, 10)
  const next = useLiveQuery(async () => (await calendar(today, plusDays(today, 60))).toSorted(byTime).find(({ day, time, end }) => day > today || !time || (end ?? time) >= now.slice(11)), [today, now])
  return (
    <HomeCard to={next ? `/agenda?dia=${next.day}` : '/agenda'} title="Agenda" icon={CalendarDays} color="blue" value={next?.title ?? 'Nenhum evento'}>
      {next ? `${formatDay(next.day, today)}${next.time ? `, ${next.time}` : ''}` : 'Nos próximos 60 dias'}
    </HomeCard>
  )
}
