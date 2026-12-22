import { parseISO } from 'date-fns'
import { Suspense } from 'react'
import { useClock } from '../shared/dates.ts'
import { modules } from './modules.ts'

const longDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

export function HomePage() {
  const now = parseISO(useClock("yyyy-MM-dd'T'HH"))
  return (
    <>
      <p className="text-muted first-letter:uppercase">{longDate.format(now)}</p>
      <h1 className="mt-1 text-[1.75rem] leading-tight font-bold">{greeting(now.getHours())}</h1>
      {modules.map(
        ({ id, Home }) =>
          Home && (
            <Suspense key={id} fallback={null}>
              <Home />
            </Suspense>
          ),
      )}
    </>
  )
}

function greeting(hour: number) {
  if (hour < 5) return 'Boa noite'
  if (hour < 12) return 'Bom dia'
  return hour < 18 ? 'Boa tarde' : 'Boa noite'
}
