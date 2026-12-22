import { parseISO } from 'date-fns'
import { Suspense } from 'react'
import { useClock } from '../shared/dates.ts'
import { Screen } from '../shared/Screen.tsx'
import { modules } from './modules.ts'

const longDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' })
const month = new Intl.DateTimeFormat('pt-BR', { month: 'long' })

export function HomePage() {
  const now = parseISO(useClock("yyyy-MM-dd'T'HH"))
  return (
    <Screen
      title={greeting(now.getHours())}
      quiet
      top={
        <div className="mt-3 lg:flex lg:items-end lg:gap-14">
          <p className="flex items-end gap-3">
            <span className="sr-only">{longDate.format(now)}</span>
            <span aria-hidden className="text-[6.5rem] leading-[0.76] font-extrabold tracking-[-0.035em]">
              {now.getDate()}
            </span>
            <span aria-hidden className="text-lg leading-tight font-semibold">
              <span className="block first-letter:uppercase">{weekday.format(now)}</span>
              <span className="text-muted">de {month.format(now)}</span>
            </span>
          </p>
          {modules.map(
            ({ id, HomeTop }) =>
              HomeTop && (
                // Guarda o lugar, para a folha não pular quando o módulo carregar.
                <Suspense key={id} fallback={<div className="h-37.25 lg:h-15" />}>
                  <HomeTop />
                </Suspense>
              ),
          )}
        </div>
      }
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
