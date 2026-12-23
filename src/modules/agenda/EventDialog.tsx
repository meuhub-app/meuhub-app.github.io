import { Trash2 } from '../../shared/icons.tsx'
import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { backgrounds, colorNames, type Color } from '../../shared/colors.ts'
import { dayOf } from '../../shared/dates.ts'
import { useItem } from '../../shared/db/items.ts'
import { Favorite } from '../../shared/Favorite.tsx'
import { Field } from '../../shared/Field.tsx'
import { updateItem } from '../../shared/db/items.ts'
import { readStored, savePreference } from '../../shared/preference.ts'
import { RepeatFields } from '../../shared/RepeatFields.tsx'
import { Pills } from '../../shared/ui.tsx'
import { useOnce, useSave } from '../../shared/useSave.ts'
import { removeEvent, saveEvent, type Event, type EventValues, type Scope } from './events.ts'

const DRAFT = 'draft-event'
const scopes = { one: 'Só este', next: 'Este e os próximos', all: 'Todos' }

interface EventDialogProps {
  initial?: Partial<EventValues>
  onClosed: () => void
  /** Algo mudou: mostra o aviso com "Desfazer". */
  onDone: (text: string, undo: () => Promise<unknown>) => void
}

/** Ao contrário das outras janelas, esta tem "Salvar": em um evento repetido, é preciso escolher o que muda. */
export function EventDialog({ initial, ...props }: EventDialogProps) {
  const [params] = useSearchParams()
  const id = params.get('abrir')
  const event = useItem('event', id)
  const day = params.get('dia') ?? dayOf()
  if (id) return event && <EventForm key={`${id} ${day}`} event={event} day={day} {...props} />
  return params.get('novo') === 'event' && <EventForm day={day} initial={initial} {...props} />
}

function EventForm({ event, day, initial, onClosed, onDone }: EventDialogProps & { event?: Event; day: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const after = useRef<() => void>(undefined)
  const [save, error] = useSave()
  const once = useOnce()
  const [problem, setProblem] = useState('')
  const [scope, setScope] = useState<Scope>('one')
  const [values, setValues] = useState<EventValues>(() =>
    // Evento repetido abre no dia tocado, e não no primeiro da série.
    event ? { ...event, day: event.repeat ? day : event.day } : { title: '', day, start: null, end: null, place: '', notes: '', color: 'blue', repeat: null, until: null, ...(initial ?? readDraft()) },
  )

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  function change(changes: Partial<EventValues>) {
    const next = { ...values, ...changes }
    setValues(next)
    setProblem('')
    if (!event) savePreference(DRAFT, JSON.stringify(next))
  }

  function finish(text: string, undo: () => Promise<unknown>) {
    after.current = () => onDone(text, undo)
    dialog.current?.close()
  }

  function submit(submitted: FormEvent) {
    submitted.preventDefault()
    const { title, day: chosen, start, end, repeat, until } = values
    if (!title.trim()) return setProblem('Escreva o nome do evento.')
    if (!chosen) return setProblem('Escolha o dia.')
    if (start && end && end <= start) return setProblem('O fim precisa ser depois do começo.')
    if (repeat && until && until < chosen) return setProblem('A repetição termina antes do primeiro dia.')
    once(async () => {
      let undo: () => Promise<unknown> = async () => {}
      if (!(await save(saveEvent({ ...values, end: start ? end : null }, event, event && day, event?.repeat ? scope : 'all').then((back) => (undo = back))))) return
      savePreference(DRAFT, '')
      finish(event ? 'Evento mudado' : 'Evento criado', undo)
    })
  }

  async function remove() {
    let undo: () => Promise<unknown> = async () => {}
    if (await save(removeEvent(event!, day, event!.repeat ? scope : 'all').then((back) => (undo = back)))) finish('Evento excluído', undo)
  }

  const input = (name: 'day' | 'start' | 'end' | 'until' | 'place', label: string, type: string, disabled = false) => (
    <Field label={label}>
      {(id) => (
        <input
          id={id}
          type={type}
          autoComplete="off"
          max={type === 'date' ? '9999-12-31' : undefined}
          disabled={disabled}
          value={(!disabled && values[name]) || ''}
          onChange={({ target }) => change({ [name]: name === 'place' || name === 'day' ? target.value : target.value || null })}
          className="field"
        />
      )}
    </Field>
  )

  return (
    <dialog
      ref={dialog}
      aria-label={event ? 'Editar evento' : 'Novo evento'}
      className="dialog"
      onClose={(closed) => {
        if (closed.currentTarget.open) return
        onClosed()
        after.current?.()
      }}
    >
      <form onSubmit={submit} className="flex min-h-0 flex-col">
        <div className={`on-bright p-5 pt-6 md:px-7 ${backgrounds[values.color]}`}>
          {!event && <p className="mb-3 text-xl font-extrabold tracking-[-0.03em]">Novo evento</p>}
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <Field label="Evento">
                {(id) => <input id={id} autoFocus={matchMedia('(pointer: fine)').matches} autoComplete="off" value={values.title} onChange={({ target }) => change({ title: target.value })} className="field field-title" />}
              </Field>
            </div>
            {event && <Favorite on={event.favorite} onChange={(favorite) => save(updateItem(event.id, { favorite }))} />}
          </div>
        </div>
        <div className="grid min-h-0 gap-5 overflow-y-auto p-5 md:p-7">
          {input('day', 'Dia', 'date')}
          <div className="grid grid-cols-2 gap-3">
            {input('start', 'Começa', 'time')}
            {input('end', 'Termina', 'time', !values.start)}
          </div>
          <RepeatFields repeat={values.repeat} dueDate={values.day} onChange={(repeat) => change({ repeat })} />
          {values.repeat && input('until', 'Repetir até (em branco: sem fim)', 'date')}
          {input('place', 'Lugar', 'text')}
          <Field label="Anotações">
            {(id) => <textarea id={id} value={values.notes} onChange={({ target }) => change({ notes: target.value })} className="field field-sizing-content min-h-24 resize-none py-3" />}
          </Field>
          <fieldset>
            <legend className="mb-1.5 font-semibold">Cor</legend>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(colorNames) as Color[]).map((name) => (
                <label key={name} title={colorNames[name]} className="grid size-11 place-items-center rounded-full has-checked:bg-raised has-focus-visible:outline-3 has-focus-visible:outline-accent">
                  <input type="radio" name="event-color" checked={values.color === name} onChange={() => change({ color: name })} aria-label={colorNames[name]} className="sr-only" />
                  <span aria-hidden className={`rounded-full ${backgrounds[name]} ${values.color === name ? 'size-8' : 'size-6.5'}`} />
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="grid gap-3 border-t border-line p-3.5 md:px-7">
          <p role="alert" className="font-semibold text-danger empty:hidden">
            {error || problem}
          </p>
          {event?.repeat && (
            <div>
              <p className="mb-1.5 text-sm font-semibold">Mudar ou excluir</p>
              <Pills label="Mudar ou excluir" options={scopes} value={scope} onChange={setScope} />
            </div>
          )}
          <div className="flex justify-between gap-2">
            {event ? (
              <button type="button" onClick={remove} className="button button-quiet">
                <Trash2 size={20} aria-hidden />
                Excluir
              </button>
            ) : (
              <span />
            )}
            <span className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!event) savePreference(DRAFT, '')
                  dialog.current?.close()
                }}
                className="button button-quiet"
              >
                Cancelar
              </button>
              <button type="submit" className="button button-primary">
                Salvar
              </button>
            </span>
          </div>
        </div>
      </form>
    </dialog>
  )
}

function readDraft(): Partial<EventValues> {
  try {
    return JSON.parse(readStored(DRAFT) || '{}')
  } catch {
    return {}
  }
}
