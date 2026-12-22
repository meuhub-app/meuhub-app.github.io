import { useState } from 'react'
import { createItems } from '../../shared/db/items.ts'
import { Field } from '../../shared/Field.tsx'
import { plural } from '../../shared/text.ts'
import { useSave } from '../../shared/useSave.ts'
import { decode, readCsv } from './csv.ts'
import { newMemory } from './srs.ts'

const MAX_BYTES = 2_000_000

/** Cartões de um arquivo ou colados de uma planilha. Nada é gravado antes de a pessoa ver a prévia. */
export function ImportCards({ deckId, fronts, today, onDone }: { deckId: string; fronts: string[]; today: string; onDone: () => void }) {
  const [text, setText] = useState('')
  const [problem, setProblem] = useState('')
  const [save, error] = useSave()
  const { cards, skipped } = readCsv(text)
  const known = new Set(fronts)
  const fresh = cards.filter(({ front }) => !known.has(front) && known.add(front))
  const repeated = cards.length - fresh.length

  async function pick(file: File | undefined) {
    if (!file) return
    setProblem('')
    if (file.size > MAX_BYTES) return setProblem('O arquivo é grande demais: o limite é 2 MB.')
    try {
      setText(decode(await file.arrayBuffer()))
    } catch {
      setProblem('Não consegui ler esse arquivo. Tente salvar de novo como CSV.')
    }
  }

  async function add() {
    if (await save(createItems('card', fresh.map((card) => ({ ...card, ...newMemory(today) })), { parentId: deckId }))) onDone()
  }

  return (
    <section aria-label="Importar cartões" className="card mt-5 grid gap-5">
      <p className="max-w-prose">
        Uma linha por cartão, com a frente e o verso separados por ponto e vírgula. Exemplo: <strong>dog;cachorro</strong>. Também dá para copiar duas colunas de uma planilha e colar aqui.
      </p>
      <Field label="Arquivo CSV">
        {(id) => <input id={id} type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" onChange={({ target }) => pick(target.files?.[0])} className="field py-2" />}
      </Field>
      <Field label="Ou cole aqui">
        {(id) => <textarea id={id} value={text} onChange={({ target }) => setText(target.value)} className="field max-h-60 min-h-28 resize-none py-3" />}
      </Field>
      <p role="alert" className="font-semibold text-danger empty:hidden">
        {problem || error}
      </p>
      {text.trim() && (
        <div className="grid gap-3">
          <p role="status" className="font-semibold">
            {plural(fresh.length, 'cartão novo', 'cartões novos')}
            {repeated > 0 && `, ${repeated} já no baralho`}
            {skipped > 0 && `, ${plural(skipped, 'linha ignorada', 'linhas ignoradas')} (sem frente ou sem verso)`}
          </p>
          {fresh.length > 0 && (
            <ul className="grid gap-2">
              {fresh.slice(0, 5).map(({ front, back }) => (
                <li key={front} className="grid grid-cols-2 gap-3 rounded-2xl bg-page px-4 py-2.5">
                  <span className="line-clamp-3 font-semibold wrap-anywhere">{front}</span>
                  <span className="line-clamp-3 wrap-anywhere">{back}</span>
                </li>
              ))}
              {fresh.length > 5 && <li className="px-4 text-muted">e mais {fresh.length - 5}</li>}
            </ul>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={fresh.length === 0} onClick={add} className="button button-primary">
          Adicionar ao baralho
        </button>
        <button type="button" onClick={onDone} className="button button-quiet">
          Cancelar
        </button>
      </div>
    </section>
  )
}
