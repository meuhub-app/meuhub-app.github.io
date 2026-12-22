import { useState, type FormEvent } from 'react'
import { createItem, updateItem, type Item } from '../../shared/db/items.ts'
import { moveToTrash, restoreFromTrash } from '../../shared/db/trash.ts'
import { plural } from '../../shared/text.ts'
import { Check, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useUndo } from '../../shared/useUndo.tsx'
import { bySection } from './home.ts'

export function ShoppingTab({ items }: { items: Item<'shopping'>[] }) {
  const { open } = useDialogs()
  const [name, setName] = useState('')
  const [save, error] = useSave()
  const { undoBar, offerUndo } = useUndo(save)
  const bought = items.filter((item) => item.bought)

  async function add(event: FormEvent) {
    event.preventDefault()
    if (name.trim() && (await save(createItem('shopping', { name: name.trim(), amount: '', section: '', bought: false })))) setName('')
  }

  async function clear() {
    const ids = bought.map(({ id }) => id)
    const all = (change: (id: string) => Promise<unknown>) => Promise.all(ids.map(change))
    if (await save(all(moveToTrash))) offerUndo({ text: `${plural(ids.length, 'item tirado', 'itens tirados')} da lista`, undo: () => all(restoreFromTrash), focus: true })
  }

  const rows = (list: Item<'shopping'>[], label: string) => (
    <Rows label={label}>
      {list.map((item) => (
        <Row
          key={item.id}
          title={item.name}
          lead={<Check checked={item.bought} label={`Comprei: ${item.name}`} onChange={() => save(updateItem<'shopping'>(item.id, { bought: !item.bought }))} />}
          done={item.bought}
          meta={item.amount}
          onOpen={() => open(item.id)}
        />
      ))}
    </Rows>
  )

  return (
    <>
      <form onSubmit={add} className="mt-5 flex gap-2">
        <input value={name} onChange={({ target }) => setName(target.value)} autoComplete="off" enterKeyHint="done" placeholder="O que falta comprar?" aria-label="Novo item de compra" className="field min-w-0 flex-1 bg-surface" />
        <button type="submit" disabled={!name.trim()} className="button button-primary">
          Pôr na lista
        </button>
      </form>
      <p role="alert" className="font-semibold text-danger not-empty:mt-3">
        {error}
      </p>
      {items.length === 0 && <p className="card mt-4 text-muted">A lista está vazia. Toque em um item, depois, para pôr a quantidade e a seção do mercado.</p>}
      {bySection(items.filter((item) => !item.bought)).map(({ name: section, items: list }) => (
        <Section key={section} title={section || 'Sem seção'}>
          {rows(list, section || 'Sem seção')}
        </Section>
      ))}
      {bought.length > 0 && (
        <Section
          title="Já comprei"
          action={
            <button type="button" onClick={clear} className="button px-4">
              Tirar da lista
            </button>
          }
        >
          {rows(bought, 'Já comprei')}
        </Section>
      )}
      {undoBar}
    </>
  )
}
