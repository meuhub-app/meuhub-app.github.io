import { useState } from 'react'
import { Pills } from '../../shared/ui.tsx'
import { randomInt } from './random.ts'

const sides = { 4: 'D4', 6: 'D6', 8: 'D8', 10: 'D10', 12: 'D12', 20: 'D20' }
const amounts = { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6' }
// Lugares das bolinhas em uma grade de 3 por 3.
const dots = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]

export default function DiceTool() {
  const [side, setSide] = useState<string>('6')
  const [amount, setAmount] = useState<string>('2')
  const [roll, setRoll] = useState<{ key: number; values: number[]; side: string }>()

  return (
    <div className="card grid gap-5">
      <div className="grid gap-2">
        <p className="font-semibold">Tipo de dado</p>
        <Pills label="Tipo de dado" options={sides as Record<string, string>} value={side} onChange={setSide} />
      </div>
      <div className="grid gap-2">
        <p className="font-semibold">Quantos dados</p>
        <Pills label="Quantos dados" options={amounts as Record<string, string>} value={amount} onChange={setAmount} />
      </div>
      <button
        type="button"
        onClick={() => setRoll({ key: (roll?.key ?? 0) + 1, side, values: Array.from({ length: Number(amount) }, () => randomInt(Number(side)) + 1) })}
        className="button button-primary button-large"
      >
        Rolar
      </button>
      {roll && (
        <div key={roll.key} className="pop flex flex-wrap justify-center gap-3" aria-hidden>
          {roll.values.map((value, i) => (
            <span key={i} className="on-bright grid size-20 place-items-center rounded-3xl bg-blue">
              {roll.side === '6' ? (
                <span className="grid size-12 grid-cols-3 gap-1">
                  {Array.from({ length: 9 }, (_, at) => (
                    <span key={at} className={`rounded-full ${dots[value].includes(at) ? 'bg-ink' : ''}`} />
                  ))}
                </span>
              ) : (
                <span className="text-3xl font-extrabold">{value}</span>
              )}
            </span>
          ))}
        </div>
      )}
      <p role="status" className="text-center text-xl font-bold">
        {roll && (roll.values.length === 1 ? `Saiu ${roll.values[0]}` : `${roll.values.join(' + ')} = ${roll.values.reduce((sum, value) => sum + value, 0)}`)}
      </p>
    </div>
  )
}
