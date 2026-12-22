import { useLiveQuery } from 'dexie-react-hooks'
import { Trash2 } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { backgrounds, colorNames, colorOf, type Color } from './colors.ts'
import { db, type Item } from './db/db.ts'
import { createItem, updateItem, useItems, type Fields, type Kind } from './db/items.ts'
import { kinds } from './db/kinds.ts'
import { Favorite } from './Favorite.tsx'
import { formatMoney, formatNumber, parseMoney, parseNumber } from './money.ts'
import { Parts } from './Parts.tsx'
import { readStored, savePreference } from './preference.ts'
import { useOnce, useSave } from './useSave.ts'
import { useUndo } from './useUndo.tsx'

type Values = Record<string, any>

export interface FormField {
  /** Nome do campo no item. `parentId` e `tags` também valem. */
  name: string
  label: string
  type: 'text' | 'long' | 'code' | 'number' | 'money' | 'date' | 'time' | 'choice' | 'color' | 'lines' | 'parts' | 'check' | 'parent' | 'tags' | 'custom'
  hint?: string
  /** Pode ficar vazio. Texto comum sempre pode; os outros tipos viram nulo. */
  optional?: boolean
  options?: Record<string, string>
  /** Para `text`: o que já foi usado antes, oferecido ao digitar. */
  suggest?: string[]
  /** Para `parent`: o tipo do item pai. */
  kind?: Kind
  /** Para `parts`: como chamar uma linha. */
  noun?: string
  min?: number
  max?: number
  /** Só números inteiros. Em `choice`, a opção é gravada como número. */
  whole?: boolean
  /** Ocupa meia largura. */
  half?: boolean
  when?: (values: Values) => boolean
  render?: (value: any, change: (value: any) => void, values: Values) => ReactNode
}

export interface FormDef<K extends Kind = Kind> {
  /** Título da janela ao criar: "Nova matéria". */
  create: string
  /** O primeiro campo fica em destaque, na parte colorida. */
  fields: FormField[]
  start: () => Fields[K]
  /** Sem ela, a cor sai do id do item. */
  color?: Color
  /** Conteúdo extra embaixo dos campos, só ao editar. */
  extra?: (item: Item<K>) => ReactNode
  /** Ajusta os valores antes de gravar, quando um campo depende de outro. */
  prepare?: (values: Fields[K]) => Fields[K]
  /** O que está errado entre dois campos (fim antes do começo, por exemplo). Enquanto houver, nada é gravado. */
  problem?: (values: Fields[K]) => string | false | undefined
}
export type Forms = { [K in Kind]?: FormDef<K> }

/** As janelas de criar e editar de uma tela. Coloque uma vez, no fim dela. */
export function Dialogs({ forms }: { forms: Forms }) {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [save, error] = useSave()
  const { undoBar, trash } = useUndo(save)
  const id = params.get('abrir')
  const kind = params.get('novo')
  const item = useLiveQuery(async () => (id ? db.items.get(id) : undefined), [id])

  function close() {
    if (state?.openedHere) return navigate(-1)
    const next = new URLSearchParams(params)
    next.delete('abrir')
    next.delete('novo')
    setParams(next, { replace: true })
  }

  const editing = item && item.id === id && !item.deletedAt ? (forms[item.kind] as FormDef | undefined) : undefined
  const creating = kind && Object.hasOwn(forms, kind) ? (forms[kind as Kind] as FormDef) : undefined
  return (
    <>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      {creating && <ItemForm key={kind} form={creating} kind={kind as Kind} initial={state?.initial} onClosed={close} />}
      {editing && <ItemForm key={id} form={editing} kind={item!.kind} item={item} onClosed={close} onTrash={async () => {
            const inside = await db.items.where('parentId').equals(id!).filter(({ deletedAt }) => !deletedAt).count()
            trash(id!, inside > 0 ? 'Foi para a lixeira, com o que tinha dentro' : 'Foi para a lixeira')
          }} />}
      {undoBar}
    </>
  )
}

interface ItemFormProps {
  form: FormDef
  kind: Kind
  item?: Item
  initial?: Values
  onClosed: () => void
  onTrash?: () => void
}

/** Ao criar, há "Salvar", e o rascunho sobrevive se o app fechar. Ao editar, cada mudança é salva na hora. */
function ItemForm({ form, kind, item, initial, onClosed, onTrash }: ItemFormProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const lastSave = useRef(Promise.resolve(true))
  const after = useRef<() => void>(undefined)
  const [save, error] = useSave()
  const once = useOnce()
  const draft = `draft-${kind}`
  const [values, setValues] = useState<Values>(() => item ?? { parentId: null, tags: [], ...form.start(), ...(initial ?? readDraft(draft)) })
  const [wrong, setWrong] = useState<string[]>([])
  const visible = form.fields.filter(({ when }) => !when || when(values))
  const [first, ...others] = visible
  const problem = wrong.length === 0 && form.problem?.(clean(values, form) as never)

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  function change(field: FormField, value: unknown) {
    const next = { ...values, [field.name]: value }
    setValues(next)
    const bad = !isValid(field, value)
    setWrong(bad && item ? [...new Set([...wrong, field.name])] : wrong.filter((name) => name !== field.name))
    if (!item) return savePreference(draft, JSON.stringify(next))
    // Campo inválido não é gravado: fica o último valor bom.
    if (!bad && !form.problem?.(clean(next, form) as never)) {
      const prepared = form.prepare ? (form.prepare(clean(next, form) as never) as Values) : { [field.name]: cleanValue(field, value) }
      lastSave.current = save(updateItem(item.id, prepared))
    }
  }

  function clearDraft() {
    savePreference(draft, '')
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (item) return close()
    const bad = visible.filter((field) => !isValid(field, values[field.name])).map(({ name }) => name)
    setWrong(bad)
    if (form.problem?.(clean(values, form) as never)) return
    if (bad.length > 0) return document.getElementById(`${kind}-${bad[0]}`)?.focus()
    const { parentId, tags, ...rest } = clean(values, form)
    const ready = (form.prepare ? form.prepare(rest as never) : rest) as Fields[Kind]
    once(async () => {
      if (!(await save(createItem(kind, ready, { parentId, tags })))) return
      clearDraft()
      dialog.current?.close()
    })
  }

  async function close() {
    // Se não salvou, a janela continua aberta com o texto digitado.
    if (await lastSave.current) dialog.current?.close()
  }

  const input = (field: FormField, big = false) => (
    <Control key={field.name} id={`${kind}-${field.name}`} field={field} big={big} values={values} wrong={wrong.includes(field.name)} onChange={(value) => change(field, value)} />
  )
  const color = (values.color as Color | undefined) ?? form.color ?? colorOf(values.parentId ?? item?.id ?? kind)

  return (
    <dialog
      ref={dialog}
      aria-label={item ? `Editar: ${kinds[kind].label}` : form.create}
      className="dialog"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClose={(event) => {
        if (event.currentTarget.open) return
        onClosed()
        // Só agora, com a janela já fora do endereço: senão "Desfazer" abriria ela de novo.
        after.current?.()
      }}
      onMouseDown={(event) => event.target === event.currentTarget && close()}
    >
      <form onSubmit={submit} className="flex min-h-0 flex-col">
        <div className={`on-bright p-5 pt-6 md:px-7 ${backgrounds[color]}`}>
          {!item && <p className="mb-3 text-xl font-extrabold tracking-[-0.03em]">{form.create}</p>}
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">{input(first, true)}</div>
            {item && <Favorite on={item.favorite} onChange={(favorite) => save(updateItem(item.id, { favorite }))} />}
          </div>
        </div>
        <div className="grid min-h-0 grid-cols-2 gap-x-3 gap-y-5 overflow-y-auto p-5 md:p-7">
          {others.map((field) => (
            <div key={field.name} className={field.half ? '' : 'col-span-2'}>
              {input(field)}
            </div>
          ))}
          {item && form.extra && <div className="col-span-2">{form.extra(item as never)}</div>}
        </div>
        <div className="border-t border-line p-3.5 md:px-7">
          <p role="alert" className="font-semibold text-danger not-empty:mb-3">
            {error || problem || (wrong.length > 0 && 'Confira os campos marcados.')}
          </p>
          <div className="flex justify-between gap-2">
            {item ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    after.current = onTrash
                    dialog.current?.close()
                  }}
                  className="button button-quiet"
                >
                  <Trash2 size={20} aria-hidden />
                  Excluir
                </button>
                <button type="submit" className="button button-primary">
                  Pronto
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    clearDraft()
                    dialog.current?.close()
                  }}
                  className="button button-quiet"
                >
                  Cancelar
                </button>
                <button type="submit" className="button button-primary">
                  Salvar
                </button>
              </>
            )}
          </div>
        </div>
      </form>
    </dialog>
  )
}

/** Campos soltos em uma tela, salvos a cada mudança. Para os ajustes de um módulo. */
export function AutoForm({ id, fields, initial, onSave }: { id: string; fields: FormField[]; initial: Values; onSave: (changes: any) => void }) {
  const [values, setValues] = useState(initial)
  const [wrong, setWrong] = useState<string[]>([])
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5">
      {fields
        .filter(({ when }) => !when || when(values))
        .map((field) => (
          <div key={field.name} className={field.half ? '' : 'col-span-2'}>
            <Control
              id={`${id}-${field.name}`}
              field={field}
              big={false}
              values={values}
              wrong={wrong.includes(field.name)}
              onChange={(value) => {
                setValues({ ...values, [field.name]: value })
                const bad = !isValid(field, value)
                setWrong(bad ? [...new Set([...wrong, field.name])] : wrong.filter((name) => name !== field.name))
                if (!bad) onSave({ [field.name]: cleanValue(field, value) })
              }}
            />
          </div>
        ))}
    </div>
  )
}

function readDraft(key: string): Values {
  try {
    return JSON.parse(readStored(key) || '{}')
  } catch {
    return {}
  }
}

function isValid(field: FormField, value: unknown) {
  if (value === undefined) return false // O que foi digitado não é um valor.
  if (field.name === 'parentId') return field.optional || value !== null
  if (field.type === 'text' || field.type === 'long' || field.type === 'code') return field.optional || /\S/.test(value as string)
  return field.optional || value !== null
}

/** Linhas em branco não são gravadas. */
function cleanValue(field: FormField, value: any) {
  if (field.type === 'lines' || field.type === 'tags') return value.map((line: string) => line.trim()).filter(Boolean)
  if (field.type === 'parts') return value.filter((part: { title: string }) => part.title.trim())
  if (field.type === 'text') return value.trim()
  return value
}

function clean(values: Values, form: FormDef) {
  const next = { ...values }
  for (const field of form.fields) if (field.name in next) next[field.name] = cleanValue(field, next[field.name])
  return next
}

interface ControlProps {
  id: string
  field: FormField
  big: boolean
  values: Values
  wrong: boolean
  onChange: (value: any) => void
}

function Control({ id, field, big, values, wrong, onChange }: ControlProps) {
  const { type, label, optional, options, min, max } = field
  const value = values[field.name]
  // Números e dinheiro guardam o que foi digitado: "12," ainda não é um valor, mas não pode sumir.
  const [raw, setRaw] = useState(() =>
    value === null || value === undefined ? '' : type === 'money' ? formatMoney(value).replace(/^R\$\s?/, '') : type === 'number' ? formatNumber(value, 4).replaceAll('.', '') : '',
  )
  const [lines, setLines] = useState(() => (type === 'lines' ? (value as string[]).join('\n') : type === 'tags' ? (value as string[]).join(' ') : ''))
  const shared = {
    id,
    'aria-invalid': wrong || undefined,
    'aria-describedby': field.hint ? `${id}-hint` : undefined,
    className: `field ${big ? 'field-title' : ''}`,
  }

  if (type === 'custom') return field.render!(value, onChange, values)
  if (type === 'parts') return <Parts label={label} noun={field.noun ?? 'item'} initial={value} onChange={onChange} />
  if (type === 'check') {
    return (
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input type="checkbox" className="check" checked={value} onChange={(event) => onChange(event.target.checked)} />
        {label}
      </label>
    )
  }
  if (type === 'color') {
    return (
      <fieldset>
        <legend className="mb-1.5 font-semibold">{label}</legend>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(colorNames) as Color[]).map((name) => (
            <label key={name} title={colorNames[name]} className="grid size-11 place-items-center rounded-full has-checked:bg-raised has-focus-visible:outline-3 has-focus-visible:outline-accent">
              <input type="radio" name={id} checked={value === name} onChange={() => onChange(name)} aria-label={colorNames[name]} className="sr-only" />
              <span aria-hidden className={`rounded-full ${backgrounds[name]} ${value === name ? 'size-8' : 'size-6.5'}`} />
            </label>
          ))}
        </div>
      </fieldset>
    )
  }

  function control() {
    if (type === 'parent') return <ParentSelect kind={field.kind!} value={value} optional={optional} onChange={onChange} shared={shared} />
    if (type === 'choice') {
      return (
        <select {...shared} value={value ?? ''} onChange={(event) => onChange(event.target.value === '' ? null : field.whole ? Number(event.target.value) : event.target.value)}>
          {optional && <option value="">Nenhum</option>}
          {Object.entries(options!).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      )
    }
    if (type === 'long' || type === 'code' || type === 'lines') {
      return (
        <textarea
          {...shared}
          rows={3}
          spellCheck={type !== 'code'}
          value={type === 'lines' ? lines : value}
          onChange={(event) => {
            setLines(event.target.value)
            onChange(type === 'lines' ? event.target.value.split('\n') : event.target.value)
          }}
          className={`field field-sizing-content min-h-24 resize-none py-3 ${type === 'code' ? 'font-mono text-sm' : ''}`}
        />
      )
    }
    if (type === 'tags') {
      return (
        <input
          {...shared}
          autoComplete="off"
          autoCapitalize="none"
          value={lines}
          onChange={(event) => {
            setLines(event.target.value)
            onChange(event.target.value.split(/[\s,#]+/))
          }}
        />
      )
    }
    if (type === 'number' || type === 'money') {
      return (
        <input
          {...shared}
          inputMode="decimal"
          autoComplete="off"
          autoFocus={big}
          value={raw}
          onChange={(event) => {
            const text = event.target.value
            setRaw(text)
            const number = type === 'money' ? parseMoney(text) : parseNumber(text)
            const fits = number !== null && number >= (min ?? 0) && number <= (max ?? Infinity) && (!field.whole || Number.isInteger(number))
            onChange(!text.trim() ? null : fits ? number : undefined)
          }}
        />
      )
    }
    return (
      <input
        {...shared}
        type={type}
        list={field.suggest && `${id}-list`}
        autoFocus={big && matchMedia('(pointer: fine)').matches}
        autoComplete="off"
        max={type === 'date' ? '9999-12-31' : undefined}
        value={value ?? ''}
        onChange={(event) => onChange(type === 'text' ? event.target.value : event.target.value || null)}
      />
    )
  }

  return (
    <div className="grid content-start gap-1.5">
      {field.suggest && (
        <datalist id={`${id}-list`}>
          {field.suggest.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
      )}
      <label htmlFor={id} className="font-semibold">
        {label}
        {type === 'money' && ' (R$)'}
      </label>
      {control()}
      {field.hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {field.hint}
        </p>
      )}
    </div>
  )
}

interface ParentSelectProps {
  kind: Kind
  value: string | null
  optional?: boolean
  onChange: (id: string | null) => void
  shared: object
}

function ParentSelect({ kind, value, optional, onChange, shared }: ParentSelectProps) {
  const parents = useItems(kind)
  const title = kinds[kind].title as (item: Item) => string
  if (parents?.length === 0 && !optional) return <p className="font-semibold text-danger">Ainda não há nenhum item deste tipo. Crie primeiro: {kinds[kind].label.toLowerCase()}.</p>
  return (
    <select {...shared} value={parents?.some(({ id }) => id === value) ? value! : ''} onChange={(event) => onChange(event.target.value || null)}>
      <option value="" disabled={!optional}>
        {optional ? 'Nenhum' : 'Escolha'}
      </option>
      {parents?.map((parent) => (
        <option key={parent.id} value={parent.id}>
          {title(parent as Item)}
        </option>
      ))}
    </select>
  )
}

