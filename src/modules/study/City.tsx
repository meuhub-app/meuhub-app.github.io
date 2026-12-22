import { plural } from '../../shared/text.ts'
import { cityFloors, PLOTS } from './city.ts'

const paints = ['#ff7a6b', '#a58cff', '#ffb52e', '#ff7db4', '#fff', '#5b8dff']
const WIDTH = 15

/** Cidade que cresce com as horas de estudo. */
export function City({ minutes }: { minutes: number }) {
  const hours = Math.floor(minutes / 60)
  return (
    <section aria-label="Sua cidade" className="on-bright mt-3 overflow-hidden rounded-[1.75rem] bg-cyan">
      <div className="p-5 pb-0 md:px-7">
        <h3 className="heading">Sua cidade</h3>
        <p className="font-medium">
          {hours === 0 ? 'Cada hora de estudo ergue um prédio.' : `${plural(hours, 'hora', 'horas')} de estudo.`} {60 - (minutes % 60)} min para a próxima construção.
        </p>
      </div>
      <svg viewBox={`0 0 ${PLOTS * WIDTH} 112`} aria-hidden className="mt-2 block w-full">
        <circle cx="318" cy="24" r="13" fill="#ffb52e" />
        <path d="M46 34h40a9 9 0 0 0-5-17 14 14 0 0 0-26-2 10 10 0 0 0-9 19zM196 26h30a7 7 0 0 0-4-13 10 10 0 0 0-19-1 7 7 0 0 0-7 14z" fill="#fff" opacity=".75" />
        <path d="M0 104q60-16 120-6t130-4 110 6v12H0z" fill="#2cc592" />
        {cityFloors(hours).map((floors, plot) => {
          const x = plot * WIDTH + 1
          const top = 102 - floors * 9 - 3
          return floors === 0 ? (
            <path key={plot} d={`M${x + 6.5} 104v-6`} stroke="#148a63" strokeWidth="2.5" strokeLinecap="round" />
          ) : (
            <g key={plot}>
              <rect x={x} y={top} width={WIDTH - 2} height={106 - top} rx="2" fill={paints[(plot * 5) % paints.length]} />
              {Array.from({ length: floors }, (_, floor) => (
                <path key={floor} d={`M${x + 3} ${top + 5 + floor * 9}h2.5m3 0h2.5`} stroke="#1a1d2e" strokeWidth="4" opacity=".8" />
              ))}
            </g>
          )
        })}
        <path d="M0 106h360v6H0z" fill="#1a1d2e" />
      </svg>
    </section>
  )
}
