import { plural } from '../../shared/text.ts'
import { cityFloors, PLOTS } from './city.ts'

const files = import.meta.glob<string>('./art/*.webp', { eager: true, query: '?url', import: 'default' })
const WIDTH = 15
/** Onde a rua começa no desenho do fundo. */
const GROUND = 99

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
        <image href={files['./art/cidade-fundo.webp']} width="360" height="112" />
        {cityFloors(hours).map((floors, plot) => {
          const height = floors === 0 ? WIDTH - 2 : 7 + floors * 9
          return <image key={plot} href={files[`./art/${floors === 0 ? 'cidade-terreno' : `predio-${floors}`}.webp`]} x={plot * WIDTH + 1} y={GROUND - height} width={WIDTH - 2} height={height} />
        })}
      </svg>
    </section>
  )
}
