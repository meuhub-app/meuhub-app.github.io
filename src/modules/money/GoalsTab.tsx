import { ExternalLink, Pencil } from '../../shared/icons.tsx'
import { useState, type FormEvent } from 'react'
import { formatDay } from '../../shared/dates.ts'
import { updateItem, useItems, type Item } from '../../shared/db/items.ts'
import { formatMoney, parseMoney } from '../../shared/money.ts'
import { safeLink } from '../../shared/text.ts'
import { Check, IconButton, Meter, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useUndo } from '../../shared/useUndo.tsx'
import { savingPlan } from './money.ts'

export function GoalsTab({ today }: { today: string }) {
  const goals = useItems('goal')
  const wishes = useItems('wish')
  const { open, create } = useDialogs()
  const [save, error] = useSave()
  const { undoBar, offerUndo } = useUndo(save)
  if (!goals || !wishes) return null

  async function put({ id, saved }: Item<'goal'>, cents: number) {
    if (await save(updateItem<'goal'>(id, { saved: saved + cents }))) offerUndo({ text: `${formatMoney(cents)} guardados`, undo: () => updateItem<'goal'>(id, { saved }) })
  }

  return (
    <>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      <Section title="Objetivos" onAdd={() => create('goal')}>
        {goals.length === 0 ? (
          <p className="card text-muted">Diga quanto custa e até quando quer, e o app calcula quanto guardar por semana.</p>
        ) : (
          <ul className="grid items-start gap-3 lg:grid-cols-2">
            {goals.map((goal) => {
              const { missing, weekly } = savingPlan(goal, today)
              return (
                <li key={goal.id} className="card grid gap-3">
                  <div className="flex items-center gap-2">
                    <h3 className="min-w-0 flex-1 text-lg leading-tight font-bold wrap-anywhere">{goal.name}</h3>
                    <IconButton label={`Editar: ${goal.name}`} icon={Pencil} onClick={() => open(goal.id)} />
                  </div>
                  <Meter value={goal.saved} max={goal.target} color={missing === 0 ? 'done' : 'cyan'} label={`${formatMoney(goal.saved)} de ${formatMoney(goal.target)}`} />
                  <p className="text-muted">
                    {formatMoney(goal.saved)} de {formatMoney(goal.target)}
                  </p>
                  <p className="font-semibold">
                    {missing === 0 ? 'Objetivo alcançado.' : `Faltam ${formatMoney(missing)}.`}
                    {weekly !== null && (goal.day! < today ? ' O prazo já passou.' : ` Guarde ${formatMoney(weekly)} por semana, até ${formatDay(goal.day!, today)}.`)}
                  </p>
                  {missing > 0 && <PutForm goal={goal} onPut={(cents) => put(goal, cents)} />}
                </li>
              )
            })}
          </ul>
        )}
      </Section>
      <Section title="Lista de desejos" onAdd={() => create('wish')}>
        {wishes.length === 0 ? (
          <p className="card text-muted">Anote o que você quer, com o preço e o endereço da loja.</p>
        ) : (
          <Rows label="Lista de desejos">
            {wishes
              .toSorted((a, b) => Number(a.done) - Number(b.done))
              .map((wish) => {
                const link = safeLink(wish.link)
                return (
                  <Row
                    key={wish.id}
                    title={wish.name}
                    lead={<Check checked={wish.done} label={`Já tenho: ${wish.name}`} onChange={() => save(updateItem<'wish'>(wish.id, { done: !wish.done }))} />}
                    done={wish.done}
                    meta={wish.cents !== null && formatMoney(wish.cents)}
                    onOpen={() => open(wish.id)}
                    end={
                      link && (
                        <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`Abrir a loja: ${wish.name}`} title="Abrir a loja" className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-raised hover:text-ink">
                          <ExternalLink size={20} aria-hidden />
                        </a>
                      )
                    }
                  />
                )
              })}
          </Rows>
        )}
      </Section>
      {undoBar}
    </>
  )
}

function PutForm({ goal, onPut }: { goal: Item<'goal'>; onPut: (cents: number) => Promise<void> }) {
  const [text, setText] = useState('')
  const cents = parseMoney(text)
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!cents) return
    await onPut(cents)
    setText('')
  }
  return (
    <form onSubmit={submit} className="flex gap-2">
      <input inputMode="decimal" autoComplete="off" value={text} onChange={({ target }) => setText(target.value)} placeholder="R$" aria-label={`Quanto guardar para: ${goal.name}`} aria-invalid={(text !== '' && !cents) || undefined} className="field min-w-0 flex-1" />
      <button type="submit" disabled={!cents} className="button">
        Guardar
      </button>
    </form>
  )
}
