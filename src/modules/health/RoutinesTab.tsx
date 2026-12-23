import { Pencil } from '../../shared/icons.tsx'
import { useItems } from '../../shared/db/items.ts'
import { Empty, IconButton, Meter, Section } from '../../shared/ui.tsx'
import { useClock } from '../../shared/dates.ts'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { markStep } from './health.ts'

const periods = { morning: 'De manhã', night: 'De noite', other: 'Outra hora' }

export function RoutinesTab({ today }: { today: string }) {
  const routines = useItems('routine')
  const logs = useItems('routineLog')
  const hour = Number(useClock('H'))
  const { open, create } = useDialogs()
  const [save, error] = useSave()
  if (!routines || !logs) return null
  if (routines.length === 0) {
    return (
      <Empty title="Monte sua rotina" text="Uma lista curta para a manhã e outra para a noite. Ela volta limpa todo dia.">
        <button type="button" onClick={() => create('routine')} className="button button-primary">
          Criar rotina
        </button>
      </Empty>
    )
  }
  // A rotina da hora vem primeiro.
  const order = hour < 14 ? ['morning', 'other', 'night'] : ['night', 'other', 'morning']
  return (
    <Section title="Hoje" onAdd={() => create('routine')}>
      <p role="alert" className="font-semibold text-danger not-empty:mb-3">
        {error}
      </p>
      <div className="grid items-start gap-3 lg:grid-cols-2">
        {routines
          .toSorted((a, b) => order.indexOf(a.period) - order.indexOf(b.period))
          .map((routine) => {
            const done = logs.find((log) => log.parentId === routine.id && log.day === today)?.done ?? []
            // Um passo tirado da rotina não conta mais.
            const count = routine.steps.filter(({ id }) => done.includes(id)).length
            return (
              <section key={routine.id} aria-label={routine.name} className="card grid gap-3">
                <div className="flex items-center gap-2">
                  <h3 className="min-w-0 flex-1 text-lg leading-tight font-bold wrap-anywhere">
                    {routine.name}
                    <span className="block text-sm font-medium text-muted">{periods[routine.period]}</span>
                  </h3>
                  <span className="font-semibold text-muted">
                    {count} de {routine.steps.length}
                  </span>
                  <IconButton label={`Editar: ${routine.name}`} icon={Pencil} onClick={() => open(routine.id)} />
                </div>
                <Meter value={count} max={routine.steps.length} color={count === routine.steps.length ? 'done' : 'amber'} label={`${count} de ${routine.steps.length} passos`} />
                <ul>
                  {routine.steps.map(({ id, title }) => {
                    const checked = done.includes(id)
                    return (
                      <li key={id}>
                        <label className="flex min-h-11 items-center gap-3">
                          <input type="checkbox" className="check" checked={checked} onChange={() => save(markStep(routine.id, today, checked ? done.filter((step) => step !== id) : [...done, id]))} />
                          <span className={`wrap-anywhere ${checked ? 'text-muted line-through' : ''}`}>{title}</span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
      </div>
    </Section>
  )
}
