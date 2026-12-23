import { parseISO } from 'date-fns'
import { SlidersHorizontal } from '../shared/icons.tsx'
import { Suspense, type ComponentType } from 'react'
import { Link } from 'react-router'
import { useClock } from '../shared/dates.ts'
import { useStoredList } from '../shared/preference.ts'
import { HOME_HIDDEN, HOME_ORDER, HOME_WIDE, inOrder } from './homeCards.ts'
import { Sky } from './Sky.tsx'
import { TourInvite } from './TourInvite.tsx'
import { useModules } from './useModules.ts'

const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' })
const dayAndMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' })

export function HomePage() {
  const now = parseISO(useClock("yyyy-MM-dd'T'HH"))
  const modules = useModules()
  const order = useStoredList(HOME_ORDER)
  const hidden = useStoredList(HOME_HIDDEN)
  const wide = useStoredList(HOME_WIDE)
  const cards = inOrder(modules.filter(({ HomeCard }) => HomeCard), order)
  const shown = cards.filter(({ id }) => !hidden.includes(id))
  const all = (part: 'Home' | 'HomeAction' | 'HomeScene') => modules.map((module) => <Part key={module.id} show={module[part]} />)

  return (
    <div className="screen screen-wide pt-4 pb-36 md:pt-7 md:pb-16">
      <Sky hour={now.getHours()} scene={all('HomeScene')}>
        <p className="font-semibold text-muted">{greeting(now.getHours())}</p>
        <h1 className="title first-letter:uppercase max-md:max-w-60">{`${weekday.format(now).replace('-feira', '')}, ${dayAndMonth.format(now)}`}</h1>
        <div className="mt-5">{all('HomeAction')}</div>
      </Sky>
      <TourInvite />
      <div className="mt-4">{all('Home')}</div>
      {cards.length > 0 && (
        <section aria-label="Seus cartões" className="mt-9">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="heading">Seu resumo</h2>
            <Link to="/inicio/cartoes" className="button button-quiet -mr-3 text-sm">
              <SlidersHorizontal size={18} aria-hidden />
              Arrumar
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {shown.map(({ id, HomeCard }) => (
              <div key={id} className={`grid min-h-40 ${wide.includes(id) ? 'col-span-2' : ''}`}>
                <Part show={HomeCard} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function Part({ show: Show }: { show?: ComponentType }) {
  return (
    Show && (
      <Suspense fallback={null}>
        <Show />
      </Suspense>
    )
  )
}

function greeting(hour: number) {
  if (hour < 5) return 'Boa noite'
  if (hour < 12) return 'Bom dia'
  return hour < 18 ? 'Boa tarde' : 'Boa noite'
}
