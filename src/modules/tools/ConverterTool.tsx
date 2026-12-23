import { ArrowUpDown } from '../../shared/icons.tsx'
import { useState } from 'react'
import { Field } from '../../shared/Field.tsx'
import { formatNumber } from '../../shared/money.ts'
import { convert, units, unitsOf, type Group } from './units.ts'

export default function ConverterTool() {
  const [group, setGroup] = useState<Group>('length')
  const [text, setText] = useState('1')
  const [pair, setPair] = useState(['km', 'm'])
  const list = unitsOf(group)
  // Temperatura pode ser negativa.
  const normal = text.trim().replace(/\.(?=.*,)/g, '').replace(',', '.')
  const value = /^-?\d+(\.\d*)?$/.test(normal) ? Number(normal) : null
  const result = value === null ? '' : formatNumber(convert(value, group, pair[0], pair[1]), 8)

  const select = (label: string, i: number) => (
    <Field label={label}>
      {(id) => (
        <select id={id} value={pair[i]} onChange={(event) => setPair(pair.with(i, event.target.value))} className="field">
          {Object.entries(list).map(([unit, { name }]) => (
            <option key={unit} value={unit}>
              {name}
            </option>
          ))}
        </select>
      )}
    </Field>
  )

  return (
    <div className="card grid gap-5">
      <Field label="O que converter">
        {(id) => (
          <select
            id={id}
            value={group}
            onChange={(event) => {
              const next = event.target.value as Group
              setGroup(next)
              setPair(Object.keys(units[next].units).slice(0, 2))
            }}
            className="field"
          >
            {Object.entries(units).map(([key, { name }]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Quantidade">
        {(id) => <input id={id} inputMode="decimal" autoComplete="off" value={text} onChange={(event) => setText(event.target.value)} aria-invalid={value === null && text.trim() !== ''} className="field field-title" />}
      </Field>
      <div className="grid items-end gap-3 md:grid-cols-[1fr_auto_1fr]">
        {select('De', 0)}
        <button type="button" onClick={() => setPair(pair.toReversed())} className="button">
          <ArrowUpDown size={20} aria-hidden />
          Trocar
        </button>
        {select('Para', 1)}
      </div>
      <p role="status" className="on-bright rounded-2xl bg-amber p-5 text-2xl font-extrabold tracking-[-0.03em] wrap-anywhere">
        {result ? `${result} ${list[pair[1]].name}` : 'Escreva um número'}
      </p>
    </div>
  )
}
