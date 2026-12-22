import { useState } from 'react'
import { Field } from '../../shared/Field.tsx'
import { formatNumber, parseNumber } from '../../shared/money.ts'
import { enemAreas, enemCriteria, fitScores, type Essay, type Mock } from './study.ts'

/** A posição vale para a lista sem linhas em branco, que é a que será gravada. */
export function AnswerField({ options, value, onChange }: { options: string[]; value: number; onChange: (value: number) => void }) {
  const written = options.map((option) => option.trim()).filter(Boolean)
  return (
    <Field label="Resposta certa">
      {(id) => (
        <select id={id} disabled={written.length === 0} value={written[value] === undefined ? '' : value} onChange={(event) => onChange(Number(event.target.value))} className="field">
          <option value="" disabled>
            {written.length === 0 ? 'Escreva as alternativas primeiro' : 'Escolha'}
          </option>
          {written.map((option, i) => (
            <option key={i} value={i}>
              {option}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}

export function ScoresField({ criteria, scores, onChange }: Pick<Essay, 'criteria' | 'scores'> & { onChange: (scores: Essay['scores']) => void }) {
  const fitted = fitScores(criteria, scores)
  const [raw, setRaw] = useState(fitted[0] === null ? '' : formatNumber(fitted[0], 2))
  if (criteria === 'single') {
    const bad = raw.trim() !== '' && parseNumber(raw) === null
    return (
      <Field label="Nota" hint={bad ? 'Escreva só o número. Exemplo: 8,5' : 'Em branco: ainda não saiu.'}>
        {(id) => (
          <input
            id={id}
            inputMode="decimal"
            autoComplete="off"
            aria-invalid={bad || undefined}
            aria-describedby={`${id}-hint`}
            value={raw}
            onChange={({ target }) => {
              setRaw(target.value)
              const score = parseNumber(target.value)
              if (score !== null || !target.value.trim()) onChange([score])
            }}
            className="field"
          />
        )}
      </Field>
    )
  }
  return (
    <fieldset className="grid gap-3 md:grid-cols-2">
      <legend className="mb-1.5 font-semibold">Notas (0 a 200 em cada critério)</legend>
      {enemCriteria.map((name, i) => (
        <Field key={name} label={`${i + 1}. ${name}`}>
          {(id) => (
            <select id={id} value={fitted[i] ?? ''} onChange={({ target }) => onChange(fitted.with(i, target.value === '' ? null : Number(target.value)))} className="field">
              <option value="">Sem nota</option>
              {[0, 40, 80, 120, 160, 200].map((score) => (
                <option key={score}>{score}</option>
              ))}
            </select>
          )}
        </Field>
      ))}
    </fieldset>
  )
}

export function AreasField({ areas, onChange }: { areas: Mock['areas']; onChange: (areas: Mock['areas']) => void }) {
  const [lines, setLines] = useState(() =>
    enemAreas.map((name) => {
      const area = areas.find((found) => found.name === name)
      return { name, right: area ? String(area.right) : '', total: area ? String(area.total) : '45' }
    }),
  )
  const read = (line: (typeof lines)[number]) => ({ name: line.name, right: Number(line.right), total: Number(line.total) })
  const valid = (line: (typeof lines)[number]) => {
    const { right, total } = read(line)
    return /^\d+$/.test(line.right.trim()) && /^\d+$/.test(line.total.trim()) && total > 0 && right <= total
  }

  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1.5 font-semibold">Acertos por área</legend>
      {lines.map((line, i) => (
        <div key={line.name} className="grid grid-cols-[1fr_4.5rem_4.5rem] items-center gap-2">
          <span>{line.name}</span>
          {(['right', 'total'] as const).map((name) => (
            <input
              key={name}
              inputMode="numeric"
              autoComplete="off"
              aria-label={`${line.name}: ${name === 'right' ? 'acertos' : 'total de questões'}`}
              aria-invalid={(line.right.trim() !== '' && !valid(line)) || undefined}
              placeholder={name === 'right' ? 'certas' : 'de'}
              value={line[name]}
              onChange={({ target }) => {
                const next = lines.with(i, { ...line, [name]: target.value })
                setLines(next)
                onChange(next.filter(valid).map(read))
              }}
              className="field px-3 text-center"
            />
          ))}
        </div>
      ))}
      <p className="text-sm text-muted">Deixe em branco a área que não fez parte.</p>
    </fieldset>
  )
}
