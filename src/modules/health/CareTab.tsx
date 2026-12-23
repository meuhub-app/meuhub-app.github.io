import { CalendarArrowDown, Pill, Stethoscope } from '../../shared/icons.tsx'
import { formatDay } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { downloadIcs } from '../../shared/ics.ts'
import { Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { markMedicine, medicineEvents } from './health.ts'

export function CareTab({ today }: { today: string }) {
  const medicines = useItems('medicine')
  const logs = useItems('medicineLog')
  const appointments = useItems('appointment')
  const { open, create } = useDialogs()
  const [save, error] = useSave()
  if (!medicines || !logs || !appointments) return null
  const active = medicines.filter((medicine) => medicine.active)
  const next = appointments.filter(({ day }) => day >= today).toSorted((a, b) => (`${a.day}${a.time ?? ''}` < `${b.day}${b.time ?? ''}` ? -1 : 1))
  const past = appointments.filter(({ day }) => day < today).toSorted((a, b) => (a.day < b.day ? 1 : -1))
  const isTaken = (id: string, time: string) => logs.some((log) => log.parentId === id && log.day === today && log.time === time)

  return (
    <>
      <p role="note" className="notice mt-4">
        Este espaço é só um registro, e não uma orientação médica. Com o app fechado, ele não toca lembrete: leve os horários para o calendário do celular, que toca.
      </p>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      <Section title="Remédios" onAdd={() => create('medicine')}>
        {medicines.length === 0 ? (
          <p className="card text-muted">Nenhum remédio anotado.</p>
        ) : (
          <div className="grid gap-3">
            {active.map((medicine) => (
              <div key={medicine.id} className="card grid gap-3">
                <Row title={medicine.name} icon={Pill} color="coral" meta={medicine.dose || undefined} onOpen={() => open(medicine.id)} />
                <div role="group" aria-label={`Tomei hoje: ${medicine.name}`} className="flex flex-wrap gap-2">
                  {medicine.times.map((time) => {
                    const taken = isTaken(medicine.id, time)
                    return (
                      <button key={time} type="button" aria-pressed={taken} onClick={() => save(markMedicine(medicine.id, today, time, !taken))} className="toggle rounded-full px-4 font-semibold">
                        {time} {taken ? 'tomei' : 'marcar'}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
            {active.length > 0 && (
              <button type="button" onClick={() => downloadIcs(medicineEvents(medicines, today), 'remedios.ics')} className="button justify-self-start">
                <CalendarArrowDown size={20} aria-hidden />
                Baixar os horários para o calendário
              </button>
            )}
            {medicines.length > active.length && (
              <Rows label="Não estou tomando">
                {medicines
                  .filter((medicine) => !medicine.active)
                  .map((medicine) => (
                    <Row key={medicine.id} title={medicine.name} icon={Pill} color="coral" meta="Não estou tomando" onOpen={() => open(medicine.id)} />
                  ))}
              </Rows>
            )}
          </div>
        )}
      </Section>
      <Section title="Consultas" onAdd={() => create('appointment')}>
        {appointments.length === 0 ? (
          <p className="card text-muted">As consultas aparecem aqui e na Agenda.</p>
        ) : (
          <Rows label="Consultas">
            {[...next, ...past].map((item) => (
              <Row
                key={item.id}
                title={item.title}
                icon={Stethoscope}
                done={item.day < today}
                color="cyan"
                meta={
                  <>
                    <span>
                      {formatDay(item.day, today)}
                      {item.time && `, ${item.time}`}
                    </span>
                    {item.place && <span>{item.place}</span>}
                  </>
                }
                onOpen={() => open(item.id)}
              />
            ))}
          </Rows>
        )}
      </Section>
    </>
  )
}
