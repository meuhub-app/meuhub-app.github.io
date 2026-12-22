import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { formatMoney, parseMoney } from './money.ts'

interface Column {
  name: string
  label: string
  type?: 'text' | 'date' | 'money' | 'url'
  /** A linha só é salva com este campo preenchido. */
  required?: boolean
}
type Line = Record<string, string>

interface RowsEditorProps<T> {
  label: string
  noun: string
  columns: Column[]
  value: T[]
  /** Os campos que não aparecem na tela, em uma linha nova. */
  blank: object
  onChange: (rows: T[]) => void
}

/** Tabela pequena dentro de um formulário: integrantes, links, versões... Linha incompleta fica só na tela. */
export function RowsEditor<T extends { id: string }>({ label, noun, columns, value, blank, onChange }: RowsEditorProps<T>) {
  const [rows, setRows] = useState(() =>
    value.map((row) => ({
      row,
      line: Object.fromEntries(columns.map(({ name, type }) => [name, write((row as Record<string, unknown>)[name], type)])) as Line,
    })),
  )

  function update(next: typeof rows) {
    setRows(next)
    const ready = next.flatMap(({ row, line }) => {
      const read = columns.map(({ name, type }) => [name, parse(line[name], type)] as const)
      const complete = columns.every(({ name, type, required }) => (!required || line[name].trim()) && (!line[name].trim() || parse(line[name], type) !== null))
      return complete ? [{ ...row, ...Object.fromEntries(read) } as T] : []
    })
    onChange(ready)
  }

  function add() {
    const row = { ...blank, id: crypto.randomUUID() } as unknown as T
    setRows([...rows, { row, line: Object.fromEntries(columns.map(({ name, type }) => [name, write((row as Record<string, unknown>)[name], type)])) }])
  }

  return (
    <fieldset>
      <legend className="font-semibold">{label}</legend>
      {rows.length > 0 && (
        <ul className="mt-1.5 grid gap-2.5">
          {rows.map(({ row, line }, i) => (
            <li key={row.id} className="flex items-start gap-1 rounded-2xl bg-page p-2">
              <div className="grid min-w-0 flex-1 gap-2 md:grid-cols-2">
                {columns.map(({ name, label: title, type = 'text' }) => {
                  const bad = line[name].trim() !== '' && parse(line[name], type) === null
                  return (
                    <input
                      key={name}
                      type={type === 'date' ? 'date' : 'text'}
                      inputMode={type === 'money' ? 'decimal' : type === 'url' ? 'url' : undefined}
                      max={type === 'date' ? '9999-12-31' : undefined}
                      aria-label={`${title}, linha ${i + 1}`}
                      aria-invalid={bad || undefined}
                      placeholder={title}
                      autoComplete="off"
                      value={line[name]}
                      onChange={(event) => update(rows.with(i, { row, line: { ...line, [name]: event.target.value } }))}
                      className="field bg-surface"
                    />
                  )
                })}
              </div>
              <button type="button" onClick={() => update(rows.toSpliced(i, 1))} aria-label={`Tirar a linha ${i + 1}`} title="Tirar" className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-raised hover:text-ink">
                <X size={20} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={add} className="button button-quiet mt-1 -ml-3">
        <Plus size={20} aria-hidden />
        Adicionar {noun}
      </button>
    </fieldset>
  )
}

function write(value: unknown, type?: Column['type']) {
  if (value === null || value === undefined) return ''
  return type === 'money' ? formatMoney(value as number).replace(/^R\$\s?/, '') : String(value)
}

/** Nulo quando o que foi digitado não vale. */
function parse(text: string, type?: Column['type']) {
  const clean = text.trim()
  if (type === 'money') return clean ? parseMoney(clean) : 0
  if (type === 'url' && clean) {
    const url = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`
    return URL.canParse(url) && new URL(url).hostname.includes('.') ? url : null
  }
  return clean
}
