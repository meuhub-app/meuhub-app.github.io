import { Check as Tick } from '../../shared/icons.tsx'
import { formatDay } from '../../shared/dates.ts'
import type { Item } from '../../shared/db/items.ts'
import { Empty, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useUndo } from '../../shared/useUndo.tsx'
import { choreDue, doChore } from './home.ts'

export function ChoresTab({ chores, today }: { chores: Item<'chore'>[]; today: string }) {
  const { open, create } = useDialogs()
  const [save, error] = useSave()
  const { undoBar, offerUndo } = useUndo(save)
  if (chores.length === 0) {
    return (
      <Empty title="A casa em dia" text="Diga de quanto em quanto tempo cada coisa precisa ser feita: trocar a roupa de cama, regar as plantas, lavar o tênis.">
        <button type="button" onClick={() => create('chore')} className="button button-primary">
          Adicionar tarefa de casa
        </button>
      </Empty>
    )
  }

  const done = (chore: Item<'chore'>) => save(doChore(chore, today).then((undo) => offerUndo({ text: `Feito: ${chore.name}`, undo })))

  return (
    <Section title="Tarefas de casa" onAdd={() => create('chore')}>
      <p role="alert" className="font-semibold text-danger not-empty:mb-3">
        {error}
      </p>
      <Rows label="Tarefas de casa">
        {chores
          .map((chore) => ({ chore, due: choreDue(chore, today) }))
          .toSorted((a, b) => (a.due < b.due ? -1 : 1))
          .map(({ chore, due }) => (
            <Row
              key={chore.id}
              title={chore.name}
              meta={
                <>
                  <span className={due < today ? 'font-semibold text-danger' : ''}>{due < today ? `Era para ${formatDay(due, today)}` : `Próxima: ${formatDay(due, today)}`}</span>
                  {chore.who && <span>{chore.who}</span>}
                </>
              }
              end={
                chore.last === today ? (
                  <span className="shrink-0 font-semibold text-muted">feito hoje</span>
                ) : (
                  <button type="button" onClick={() => done(chore)} aria-label={`Fiz hoje: ${chore.name}`} className="button shrink-0 px-4">
                    <Tick size={18} aria-hidden />
                    Fiz
                  </button>
                )
              }
              onOpen={() => open(chore.id)}
            />
          ))}
      </Rows>
      {undoBar}
    </Section>
  )
}
