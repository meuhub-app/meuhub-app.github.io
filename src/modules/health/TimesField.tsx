import { Plus, X } from '../../shared/icons.tsx'
import { useState } from 'react'

export function TimesField({ times, onChange }: { times: string[]; onChange: (times: string[]) => void }) {
  const [lines, setLines] = useState(times)
  function update(next: string[]) {
    setLines(next)
    // Horário em branco fica só na tela. Sem nenhum preenchido, vale a última lista boa.
    if (next.some(Boolean)) onChange(next.filter(Boolean))
  }
  return (
    <fieldset>
      <legend className="mb-1.5 font-semibold">Horários</legend>
      <ul className="grid gap-2">
        {lines.map((time, i) => (
          <li key={i} className="flex items-center gap-1">
            <input type="time" value={time} onChange={({ target }) => update(lines.with(i, target.value))} aria-label={`Horário ${i + 1}`} className="field" />
            {lines.length > 1 && (
              <button type="button" onClick={() => update(lines.toSpliced(i, 1))} aria-label={`Tirar o horário ${time || i + 1}`} title="Tirar" className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-raised hover:text-ink">
                <X size={20} aria-hidden />
              </button>
            )}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setLines([...lines, ''])} className="button button-quiet mt-1 -ml-3">
        <Plus size={20} aria-hidden />
        Adicionar horário
      </button>
    </fieldset>
  )
}
