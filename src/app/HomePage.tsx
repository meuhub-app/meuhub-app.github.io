import { parseISO } from 'date-fns'
import { Suspense } from 'react'
import { useClock } from '../shared/dates.ts'
import { Screen } from '../shared/Screen.tsx'
import { modules } from './modules.ts'

const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' })
const dayAndMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' })

export function HomePage() {
  const now = parseISO(useClock("yyyy-MM-dd'T'HH"))
  return (
    <Screen
      wide
      greeting={greeting(now.getHours())}
      title={`${weekday.format(now).replace('-feira', '')}, ${dayAndMonth.format(now)}`}
      action={modules.map(
        ({ id, HomeAction }) =>
          HomeAction && (
            <Suspense key={id} fallback={null}>
              <HomeAction />
            </Suspense>
          ),
      )}
    >
      {modules.map(
        ({ id, Home }) =>
          Home && (
            <Suspense key={id} fallback={null}>
              <Home />
            </Suspense>
          ),
      )}
    </Screen>
  )
}

function greeting(hour: number) {
  if (hour < 5) return 'Boa noite'
  if (hour < 12) return 'Bom dia'
  return hour < 18 ? 'Boa tarde' : 'Boa noite'
}
