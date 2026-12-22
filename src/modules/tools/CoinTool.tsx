import { useState } from 'react'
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
        className="on-bright rounded-full"
      >
        <span key={flips.length} className="pop grid size-44 place-items-center rounded-full border-10 border-[#ffd27f] bg-amber text-3xl font-extrabold tracking-[-0.03em]">
          {flips.length === 0 ? 'Jogar' : last ? 'Cara' : 'Coroa'}
        </span>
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
