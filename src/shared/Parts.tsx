import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import type { Subtask } from './db/db.ts'

interface PartsProps {
  label: string
  /** Como chamar uma linha: "subtarefa", "conteúdo"... */
  noun: string
  initial: Subtask[]
  onChange: (parts: Subtask[]) => void
}

/** Lista de marcar. A linha nova já nasce na tela, para cada letra ser salva como nos outros campos. */
export function Parts({ label, noun, initial, onChange }: PartsProps) {
  const [parts, setParts] = useState(initial)
  const [focused, setFocused] = useState('')

  function update(next: Subtask[]) {
    setParts(next)
    onChange(next)
  }

  function add(position: number) {
    const part = { id: crypto.randomUUID(), title: '', done: false }
    setFocused(part.id)
    setParts(parts.toSpliced(position, 0, part))
  }

  return (
    <fieldset>
      <legend className="font-semibold">{label}</legend>
      {parts.length > 0 && (
        <ul className="mt-1.5 grid gap-2">
          {parts.map((part, i) => (
            <li key={part.id} className="flex items-center">
              <label className="grid size-11 shrink-0 place-items-center">
                <input
                  type="checkbox"
                  className="check"
                  checked={part.done}
                  onChange={() => update(parts.with(i, { ...part, done: !part.done }))}
                  aria-label={`Concluir: ${part.title || `${noun} sem título`}`}
                />
              </label>
              <input
                value={part.title}
                autoFocus={part.id === focused}
                autoComplete="off"
                enterKeyHint="next"
                onChange={(event) => update(parts.with(i, { ...part, title: event.target.value }))}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
                  event.preventDefault()
                  if (part.title.trim()) add(i + 1)
                }}
                aria-label={`${label}, linha ${i + 1}`}
                className="field"
              />
              <button
                type="button"
                onClick={() => update(parts.toSpliced(i, 1))}
                aria-label={`Tirar: ${part.title || i + 1}`}
                title="Tirar"
                className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-raised hover:text-ink"
              >
                <X size={20} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => add(parts.length)} className="button button-quiet mt-1 -ml-3">
        <Plus size={20} aria-hidden />
        Adicionar {noun}
      </button>
    </fieldset>
  )
}
