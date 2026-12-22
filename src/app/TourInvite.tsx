import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { saveStoredList, useStoredList } from '../shared/preference.ts'
import { isNew, TOUR } from './tour.ts'

export function TourInvite() {
  const seen = useStoredList(TOUR).length > 0
  const fresh = useLiveQuery(isNew)
  if (seen || !fresh) return null
  return (
    <div className="notice mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="font-semibold">Primeira vez aqui? Veja como funciona em quatro telas.</p>
      <div className="flex flex-wrap gap-2">
        <Link to="/tour" className="button button-primary">
          Ver
        </Link>
        <button type="button" onClick={() => saveStoredList(TOUR, ['done'])} className="button">
          Pular
        </button>
      </div>
    </div>
  )
}
