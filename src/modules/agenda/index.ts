import { CalendarDays } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'
import { parsePhrase } from '../../shared/phrase.ts'

export const agendaModule: AppModule = {
  id: 'agenda',
  name: 'Agenda',
  about: 'Dia, semana e mês',
  icon: CalendarDays,
  color: 'blue',
  art: 'agenda',
  path: '/agenda',
  routes: [{ path: '/agenda', lazy: () => import('./AgendaPage.tsx') }],
  adds: [
    {
      label: 'Evento',
      path: '/agenda?novo=event',
      understand: (text, today) => {
        const phrase = text.match(/^\s*evento\s*:?\s+(\S.*)$/i)?.[1]
        if (!phrase) return null
        const { title, dueDate, dueTime } = parsePhrase(phrase, today)
        return { title, day: dueDate ?? today, start: dueTime }
      },
    },
  ],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
  calendar: () => import('./events.ts'),
}
