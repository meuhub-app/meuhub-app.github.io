import { Pencil, RotateCcw } from '../../shared/icons.tsx'
import { formatDay } from '../../shared/dates.ts'
import { updateItem, useItems, type Item } from '../../shared/db/items.ts'
import { plural } from '../../shared/text.ts'
import { IconButton, Meter, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useUndo } from '../../shared/useUndo.tsx'
import { tripText } from './home.ts'

export function TripsTab({ today }: { today: string }) {
  const trips = useItems('trip')
  const lists = useItems('packing')
  const { open, create } = useDialogs()
  const [save, error] = useSave()
  const { undoBar, offerUndo } = useUndo(save)
  if (!trips || !lists) return null

  const change = (id: string, items: Item<'packing'>['items']) => save(updateItem<'packing'>(id, { items }))
  async function restart({ id, items }: Item<'packing'>) {
    if (await change(id, items.map((item) => ({ ...item, done: false })))) offerUndo({ text: 'Lista pronta para outra viagem', undo: () => updateItem<'packing'>(id, { items }) })
  }

  return (
    <>
      <Section title="Viagens" onAdd={() => create('trip')}>
        {trips.length === 0 ? (
          <p className="card text-muted">Anote para onde vai, os dias e o roteiro. As datas aparecem na Agenda.</p>
        ) : (
          <ul className="grid items-start gap-3 lg:grid-cols-2">
            {trips
              .toSorted((a, b) => Number(a.end < today) - Number(b.end < today) || (a.start < b.start ? -1 : 1))
              .map((trip) => (
                <li key={trip.id} className="card grid gap-3">
                  <div className="flex items-center gap-2">
                    <h3 className="min-w-0 flex-1 text-lg leading-tight font-bold wrap-anywhere">
                      {trip.name}
                      {trip.place && <span className="block text-sm font-medium text-muted">{trip.place}</span>}
                    </h3>
                    <IconButton label={`Editar: ${trip.name}`} icon={Pencil} onClick={() => open(trip.id)} />
                  </div>
                  <p>
                    <strong>{tripText(trip, today)}.</strong> De {formatDay(trip.start, today)} a {formatDay(trip.end, today)}.
                  </p>
                  {trip.plan.length > 0 && (
                    <ol className="grid gap-2">
                      {trip.plan
                        .toSorted((a, b) => (a.day < b.day ? -1 : 1))
                        .map(({ id, day, text }) => (
                          <li key={id} className="grid grid-cols-[6rem_1fr] gap-3">
                            <span className="text-sm leading-6 text-muted">{formatDay(day, today)}</span>
                            <span className="wrap-anywhere">{text}</span>
                          </li>
                        ))}
                    </ol>
                  )}
                </li>
              ))}
          </ul>
        )}
      </Section>
      <Section title="Listas de mala" onAdd={() => create('packing')}>
        <p role="alert" className="font-semibold text-danger not-empty:mb-3">
          {error}
        </p>
        {lists.length === 0 ? (
          <p className="card text-muted">Monte uma lista e use de novo em cada viagem.</p>
        ) : (
          <ul className="grid items-start gap-3 lg:grid-cols-2">
            {lists.map((list) => {
              const ready = list.items.filter(({ done }) => done).length
              return (
                <li key={list.id} className="card grid gap-3">
                  <div className="flex items-center gap-2">
                    <h3 className="min-w-0 flex-1 text-lg leading-tight font-bold wrap-anywhere">
                      {list.name}
                      <span className="block text-sm font-medium text-muted">
                        {ready} de {plural(list.items.length, 'item', 'itens')} na mala
                      </span>
                    </h3>
                    <IconButton label={`Editar: ${list.name}`} icon={Pencil} onClick={() => open(list.id)} />
                  </div>
                  <Meter value={ready} max={list.items.length} color={ready === list.items.length ? 'done' : 'cyan'} label={`${ready} de ${list.items.length}`} />
                  <ul>
                    {list.items.map((item, i) => (
                      <li key={item.id}>
                        <label className="flex min-h-11 items-center gap-3">
                          <input type="checkbox" className="check" checked={item.done} onChange={() => change(list.id, list.items.with(i, { ...item, done: !item.done }))} />
                          <span className={`wrap-anywhere ${item.done ? 'text-muted line-through' : ''}`}>{item.title}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                  {ready > 0 && (
                    <button type="button" onClick={() => restart(list)} className="button justify-self-start">
                      <RotateCcw size={18} aria-hidden />
                      Usar de novo
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </Section>
      {undoBar}
    </>
  )
}
