import { ClipboardCheck } from '../../shared/icons.tsx'
import { formatDay, useToday } from '../../shared/dates.ts'
import { updateItem, useItems } from '../../shared/db/items.ts'
import { Bars, Check, Meter, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { enemAreas, percentByArea } from './study.ts'

export function EnemTab() {
  const mocks = useItems('mock')?.toSorted((a, b) => (a.day < b.day ? 1 : -1))
  const topics = useItems('topic')
  const today = useToday()
  const { open, create } = useDialogs()
  const [save, error] = useSave()
  if (!mocks || !topics) return null
  const areas = percentByArea(mocks)

  return (
    <>
      <Section title="Simulados" onAdd={() => create('mock')}>
        {mocks.length === 0 ? (
          <p className="card text-muted">Registre os acertos de um simulado para ver em que área você vai melhor.</p>
        ) : (
          <div className="grid items-start gap-3 lg:grid-cols-2">
            <div className="card grid gap-4">
              <h3 className="font-bold">Acertos por área, em todos</h3>
              <Bars label="Acertos por área" color="cyan" max={100} bars={areas.map(({ name, right, total, percent }) => ({ label: name, value: percent, text: `${percent}% (${right} de ${total})` }))} />
            </div>
            <Rows label="Simulados">
              {mocks.map((mock) => {
                const right = mock.areas.reduce((sum, area) => sum + area.right, 0)
                const total = mock.areas.reduce((sum, area) => sum + area.total, 0)
                return <Row key={mock.id} title={mock.title} icon={ClipboardCheck} color="cyan" meta={formatDay(mock.day, today)} end={<span className="shrink-0 font-bold">{`${right} de ${total}`}</span>} onOpen={() => open(mock.id)} />
              })}
            </Rows>
          </div>
        )}
      </Section>
      <Section title="Conteúdos" onAdd={() => create('topic')}>
        <p role="alert" className="font-semibold text-danger not-empty:mb-3">
          {error}
        </p>
        {topics.length === 0 && <p className="card text-muted">Liste os conteúdos que você quer estudar em cada área e marque os que já viu.</p>}
        <div className="grid items-start gap-3 lg:grid-cols-2">
          {enemAreas.map((area) => {
            const own = topics.filter((topic) => topic.area === area)
            const done = own.filter((topic) => topic.done).length
            if (own.length === 0) return null
            return (
              <section key={area} aria-label={area} className="grid gap-2">
                <div className="grid gap-2 px-1">
                  <h3 className="flex justify-between gap-3 font-bold">
                    {area}
                    <span className="font-semibold text-muted">
                      {done} de {own.length}
                    </span>
                  </h3>
                  <Meter value={done} max={own.length} color="cyan" label={`${done} de ${own.length} conteúdos estudados`} />
                </div>
                <Rows label={area}>
                  {own.map((topic) => (
                    <Row
                      key={topic.id}
                      title={topic.title}
                      done={topic.done}
                      lead={<Check checked={topic.done} onChange={() => save(updateItem<'topic'>(topic.id, { done: !topic.done }))} label={`Já estudei: ${topic.title}`} />}
                      onOpen={() => open(topic.id)}
                    />
                  ))}
                </Rows>
              </section>
            )
          })}
        </div>
      </Section>
    </>
  )
}
