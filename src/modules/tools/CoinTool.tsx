import { useState } from 'react'
import headsUp from './art/moeda-cara.webp'
import tails from './art/moeda-coroa.webp'
import ready from './art/moeda-jogar.webp'
import { randomInt } from './random.ts'

export default function CoinTool() {
  const [flips, setFlips] = useState<boolean[]>([])
  const [last] = flips
  const heads = flips.filter(Boolean).length
  return (
    <div className="card grid justify-items-center gap-5 text-center">
      <button
        type="button"
        aria-label="Jogar a moeda"
        onClick={() => setFlips([randomInt(2) === 1, ...flips])}
        className="rounded-full"
      >
        <img key={flips.length} src={flips.length === 0 ? ready : last ? headsUp : tails} alt="" draggable={false} className="pop size-44" />
      </button>
      <p role="status" className="text-xl font-bold">
        {flips.length === 0 ? 'Toque na moeda' : last ? 'Deu cara' : 'Deu coroa'}
      </p>
      {flips.length > 1 && (
        <p className="text-muted">
          {heads} cara e {flips.length - heads} coroa em {flips.length} vezes
        </p>
      )}
    </div>
  )
}
