import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import type { List, Task } from '../../shared/db/db.ts'
import { formatDay } from '../../shared/dates.ts'
import { Field } from '../../shared/Field.tsx'
import { readStored, savePreference } from '../../shared/preference.ts'
import type { AddOption } from '../../shared/module.ts'
import { useOnce, type Save } from '../../shared/useSave.ts'
import { ListOptions, PriorityOptions } from './options.tsx'
import { parsePhrase, type PhraseFields } from '../../shared/phrase.ts'
import { createTask } from './tasks.ts'

export const DRAFT = 'task-draft'

/** O que a pessoa corrigiu à mão. Vale mais do que o que o app entendeu da frase. */
type Edits = Partial<PhraseFields & Pick<Task, 'listId' | 'description'>>

interface NewTaskProps {
  lists: List[]
  today: string
  /** Vêm da visão aberta: em Hoje, a tarefa já nasce com o prazo de hoje. */
  defaults: { dueDate: string | null; listId: string | null }
  /** Onde o rascunho fica guardado. O que vem de outro app não apaga o que a pessoa já estava escrevendo. */
  draft: string
  /** O que os outros módulos criam: a frase pode ser de um deles. */
  others: AddOption[]
  save: Save
  onClose: (created?: Task) => void
}

export function NewTask({ lists, today, defaults, draft, others, save, onClose }: NewTaskProps) {
  const input = useRef<HTMLInputElement>(null)
  // Tudo fica guardado a cada mudança, para não se perder se o app fechar.
  const [phrase, setPhrase] = useState(() => readStored(draft) ?? '')
  const [edits, setEdits] = useState(() => readEdits(draft))
  const [empty, setEmpty] = useState(false)
  const [match, setMatch] = useState<Match | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    let current = true
    findMatch(phrase, today, others).then((found) => current && setMatch(found))
    return () => {
      current = false
    }
    // `others` é uma lista nova a cada tela, com o mesmo conteúdo.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [phrase, today])

  const once = useOnce()
  const understood = parsePhrase(phrase, today)
  const fields = { ...understood, dueDate: understood.dueDate ?? defaults.dueDate, listId: defaults.listId, ...edits }

  function type(text: string) {
    setPhrase(text)
    setEmpty(false)
    savePreference(draft, text)
    // Apagou a frase toda: começa de novo, sem as correções da anterior.
    if (!text.trim()) edit({}, {})
  }

  function edit(changes: Edits, current = edits) {
    const next = { ...current, ...changes }
    setEdits(next)
    savePreference(`${draft}-edits`, JSON.stringify(next))
  }

  function close(created?: Task) {
    type('')
    onClose(created)
  }

  /** Abre o formulário do outro módulo já preenchido, para conferir e salvar. */
  function follow({ option, initial }: Match) {
    type('')
    navigate(option.path, { replace: true, state: { initial } })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    once(async () => {
      // Procura de novo: quem digita rápido e aperta Enter chega antes da resposta.
      const found = await findMatch(phrase, today, others)
      if (found) return follow(found)
      await saveTask()
    })
  }

  async function saveTask() {
    if (!phrase.trim()) {
      setEmpty(true)
      input.current?.focus()
      return
    }
    let created: Task | undefined
    const { title, ...others } = fields
    // Título apagado na correção: vale o que o app entendeu da frase.
    const creation = createTask(title.trim() || understood.title, others)
    if (await save(creation.then((task) => (created = task)))) close(created)
  }

  return (
    <form onSubmit={submit} className="card mt-3">
      <label htmlFor="new-task" className="font-semibold">
        Nova tarefa
      </label>
      <input
        id="new-task"
        ref={input}
        autoFocus
        autoComplete="off"
        enterKeyHint="done"
        value={phrase}
        onChange={(event) => type(event.target.value)}
        aria-invalid={empty}
        aria-describedby="new-task-hint new-task-error"
        className="field field-title mt-1.5"
      />
      <p id="new-task-hint" className="mt-2 text-sm text-muted">
        Pode escrever tudo junto. Exemplo: entregar relatório sexta 14h !alta #escola
      </p>
      <p id="new-task-error" role="alert" className="font-semibold text-danger not-empty:mt-1.5">
        {empty && 'Escreva um título para salvar.'}
      </p>
      {match && (
        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl bg-soft p-4">
          <p className="w-full font-semibold">Parece ser: {match.option.label.toLowerCase()}.</p>
          <button type="submit" className="button button-primary">
            Conferir e salvar
          </button>
          <button type="button" onClick={() => once(saveTask)} className="button bg-surface">
            Salvar como tarefa
          </button>
        </div>
      )}
      {phrase.trim() && !match && (
        <fieldset className="mt-6">
          <legend className="heading float-left pb-3">O app entendeu assim</legend>
          <div className="clear-both grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-x-3 gap-y-4">
            <div className="col-span-2">
              <Field label="Título">
                {(id) => (
                  <input
                    id={id}
                    autoComplete="off"
                    value={fields.title}
                    onChange={(event) => edit({ title: event.target.value })}
                    className="field"
                  />
                )}
              </Field>
            </div>
            {edits.description !== undefined && (
              <div className="col-span-2">
                <Field label="Descrição">
                  {(id) => (
                    <textarea
                      id={id}
                      rows={3}
                      value={edits.description}
                      onChange={(event) => edit({ description: event.target.value })}
                      className="field field-sizing-content max-h-60 min-h-24 resize-none py-3"
                    />
                  )}
                </Field>
              </div>
            )}
            <Field label="Prazo" hint={fields.dueDate ? formatDay(fields.dueDate, today) : undefined}>
              {(id) => (
                <input
                  id={id}
                  type="date"
                  max="9999-12-31"
                  value={fields.dueDate ?? ''}
                  onChange={(event) => edit({ dueDate: event.target.value || null })}
                  className="field"
                />
              )}
            </Field>
            <Field label="Hora">
              {(id) => (
                <input
                  id={id}
                  type="time"
                  disabled={!fields.dueDate}
                  value={(fields.dueDate && fields.dueTime) ?? ''}
                  onChange={(event) => edit({ dueTime: event.target.value || null })}
                  className="field"
                />
              )}
            </Field>
            <Field label="Prioridade">
              {(id) => (
                <select
                  id={id}
                  value={fields.priority ?? ''}
                  onChange={(event) => edit({ priority: (event.target.value || null) as Task['priority'] })}
                  className="field"
                >
                  <PriorityOptions />
                </select>
              )}
            </Field>
            <Field label="Etiquetas">
              {(id) => (
                <input
                  id={id}
                  autoComplete="off"
                  autoCapitalize="none"
                  value={fields.tags.join(' ')}
                  onChange={(event) => edit({ tags: event.target.value.split(' ') })}
                  className="field"
                />
              )}
            </Field>
            {lists.length > 0 && (
              <div className="col-span-2">
                <Field label="Lista">
                  {(id) => (
                    <select
                      id={id}
                      value={lists.some((list) => list.id === fields.listId) ? fields.listId! : ''}
                      onChange={(event) => edit({ listId: event.target.value || null })}
                      className="field"
                    >
                      <ListOptions lists={lists} />
                    </select>
                  )}
                </Field>
              </div>
            )}
          </div>
        </fieldset>
      )}
      <div className="mt-5 flex gap-2">
        {!match && (
          <button type="submit" className="button button-primary">
            Adicionar
          </button>
        )}
        <button type="button" onClick={() => close()} className="button">
          Cancelar
        </button>
      </div>
    </form>
  )
}

interface Match {
  option: AddOption
  initial: object
}

async function findMatch(phrase: string, today: string, options: AddOption[]): Promise<Match | null> {
  if (!phrase.trim()) return null
  for (const option of options) {
    const initial = await option.understand?.(phrase, today)
    if (initial) return { option, initial }
  }
  return null
}

function readEdits(draft: string): Edits {
  try {
    return JSON.parse(readStored(`${draft}-edits`) ?? '{}')
  } catch {
    return {}
  }
}
