import { useState } from 'react'
import { Field } from '../../shared/Field.tsx'
import { Pills } from '../../shared/ui.tsx'
import { CopyButton } from './CopyButton.tsx'
import { makeGroups, randomInt, shuffle } from './random.ts'

const modes = { names: 'Nomes', numbers: 'Números', groups: 'Grupos' }
type Mode = keyof typeof modes

export default function RaffleTool() {
  const [mode, setMode] = useState<Mode>('names')
  const [names, setNames] = useState('')
  const [amount, setAmount] = useState('1')
  const [range, setRange] = useState(['1', '100'])
  const [result, setResult] = useState<string[]>([])
  const [error, setError] = useState('')
  const list = names.split('\n').map((name) => name.trim()).filter(Boolean)
  const count = Number(amount)

  function draw() {
    const fail = (text: string) => {
      setError(text)
      setResult([])
    }
    setError('')
    if (!Number.isInteger(count) || count < 1) return fail('Escreva uma quantidade a partir de 1.')
    if (mode === 'numbers') {
      const [min, max] = range.map(Number)
      const total = max - min + 1
      if (!Number.isInteger(min) || !Number.isInteger(max) || total < 1) return fail('O segundo número precisa ser maior que o primeiro.')
      if (total > 1_000_000) return fail('Use um intervalo de até 1 milhão de números.')
      if (count > total) return fail(`Só existem ${total} números diferentes nesse intervalo.`)
      // Muitos números de um intervalo: embaralhar é mais rápido do que sortear até não repetir.
      if (count > total / 2) return setResult(shuffle(Array.from({ length: total }, (_, i) => String(min + i))).slice(0, count))
      const drawn = new Set<number>()
      while (drawn.size < count) drawn.add(min + randomInt(total))
      return setResult([...drawn].map(String))
    }
    if (list.length === 0) return fail('Escreva os nomes, um por linha.')
    if (count > list.length) return fail(`Só há ${list.length} ${list.length === 1 ? 'nome' : 'nomes'} na lista.`)
    if (mode === 'names') setResult(shuffle(list).slice(0, count))
    else setResult(makeGroups(list, count).map((group, i) => `Grupo ${i + 1}: ${group.join(', ')}`))
  }

  return (
    <div className="card grid gap-5">
      <Pills
        label="O que sortear"
        options={modes}
        value={mode}
        onChange={(next) => {
          setMode(next)
          setResult([])
          setError('')
        }}
      />
      {mode === 'numbers' ? (
        <div className="grid grid-cols-2 gap-3">
          {['De', 'Até'].map((label, i) => (
            <Field key={label} label={label}>
              {(id) => <input id={id} inputMode="numeric" autoComplete="off" value={range[i]} onChange={(event) => setRange(range.with(i, event.target.value))} className="field" />}
            </Field>
          ))}
        </div>
      ) : (
        <Field label="Nomes" hint={list.length > 0 ? `${list.length} na lista` : 'Um por linha'}>
          {(id) => <textarea id={id} value={names} onChange={(event) => setNames(event.target.value)} className="field field-sizing-content max-h-72 min-h-32 resize-none py-3" />}
        </Field>
      )}
      <Field label={mode === 'groups' ? 'Quantos grupos' : 'Quantos sortear'}>
        {(id) => <input id={id} inputMode="numeric" autoComplete="off" value={amount} onChange={(event) => setAmount(event.target.value)} className="field" />}
      </Field>
      <button type="button" onClick={draw} className="button button-primary button-large">
        Sortear
      </button>
      <p role="alert" className="font-semibold text-danger empty:hidden">
        {error}
      </p>
      <div role="status">
        {result.length > 0 && (
          <div className="on-bright rounded-2xl bg-pink p-5">
            <ol className="grid gap-1.5 text-xl font-extrabold tracking-[-0.03em] wrap-anywhere">
              {result.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
      {result.length > 0 && <CopyButton text={result.join('\n')} label="Copiar o resultado" />}
    </div>
  )
}
