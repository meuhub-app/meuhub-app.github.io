import { RefreshCw } from '../../shared/icons.tsx'
import { useState } from 'react'
import { CopyButton } from './CopyButton.tsx'
import { makePassword, type PasswordSet } from './random.ts'

const names: Record<PasswordSet, string> = { lower: 'Letras minúsculas', upper: 'Letras maiúsculas', digits: 'Números', symbols: 'Símbolos' }

export default function PasswordTool() {
  const [length, setLength] = useState(16)
  const [sets, setSets] = useState<PasswordSet[]>(['lower', 'upper', 'digits', 'symbols'])
  const [clear, setClear] = useState(true)
  const [made, setMade] = useState(() => makePassword(16, ['lower', 'upper', 'digits', 'symbols'], true))
  const make = (size = length, chosen = sets, easy = clear) => setMade(makePassword(size, chosen, easy))
  const strength = made.bits < 50 ? 'Fraca: aumente o tamanho' : made.bits < 75 ? 'Boa' : 'Muito forte'

  return (
    <div className="card grid gap-5">
      <output className="on-bright rounded-2xl bg-violet p-5 font-mono text-xl font-bold break-all">{made.password}</output>
      <p className="font-semibold">{strength}</p>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={made.password} label="Copiar a senha" />
        <button type="button" onClick={() => make()} className="button">
          <RefreshCw size={20} aria-hidden />
          Outra
        </button>
      </div>
      <label className="grid gap-2 font-semibold">
        <span>Tamanho: {length}</span>
        <input
          type="range"
          min={8}
          max={40}
          value={length}
          onChange={(event) => {
            const size = Number(event.target.value)
            setLength(size)
            make(size)
          }}
          className="h-11 w-full accent-ink"
        />
      </label>
      <fieldset className="grid gap-1">
        <legend className="mb-1 font-semibold">O que usar</legend>
        {(Object.keys(names) as PasswordSet[]).map((set) => (
          <label key={set} className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              className="check"
              checked={sets.includes(set)}
              // Sempre sobra pelo menos um tipo.
              disabled={sets.length === 1 && sets.includes(set)}
              onChange={() => {
                const next = sets.includes(set) ? sets.filter((other) => other !== set) : [...sets, set]
                setSets(next)
                make(length, next)
              }}
            />
            {names[set]}
          </label>
        ))}
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            className="check"
            checked={clear}
            onChange={() => {
              setClear(!clear)
              make(length, sets, !clear)
            }}
          />
          Sem letras parecidas (l e 1, O e 0)
        </label>
      </fieldset>
      <p className="text-muted">A senha não é guardada em lugar nenhum. Copie para o seu gerenciador de senhas antes de sair.</p>
    </div>
  )
}
