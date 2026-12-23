import { PenLine } from '../../shared/icons.tsx'
import { formatDay, useToday } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { Bars, Empty, Row, Rows, Section, Stat, Stats } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { enemCriteria, essayTotal, formatScore } from './study.ts'

export function EssaysTab() {
  const essays = useItems('essay')?.toSorted((a, b) => (a.day < b.day ? -1 : 1))
  const today = useToday()
  const { open, create } = useDialogs()
  if (!essays) return null
  if (essays.length === 0) {
    return (
      <Empty title="Guarde as suas redações" text="Tema, texto e a nota de cada critério. Com duas ou mais notas, você vê a evolução.">
        <button type="button" onClick={() => create('essay')} className="button button-primary">
          Adicionar redação
        </button>
      </Empty>
    )
  }
  const graded = essays.filter((essay) => essay.criteria === 'enem' && essayTotal(essay) !== null)
  const totals = graded.map((essay) => essayTotal(essay)!)
  const average = (values: number[]) => Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
  return (
    <>
      {graded.length > 0 && (
        <>
          <Stats>
            <Stat label="Última nota (ENEM)" value={totals.at(-1)} />
            <Stat label="Melhor nota" value={Math.max(...totals)} />
            <Stat label="Média" value={average(totals)} />
          </Stats>
          <div className="mt-3 grid items-start gap-3 lg:grid-cols-2">
            {graded.length > 1 && (
              <div className="card grid gap-4">
                <h2 className="font-bold">Evolução, de 0 a 1000</h2>
                <Bars label="Evolução" color="violet" max={1000} bars={graded.slice(-8).map((essay) => ({ label: `${formatDay(essay.day, today)}: ${essay.theme}`, value: essayTotal(essay)!, text: String(essayTotal(essay)) }))} />
              </div>
            )}
            <div className="card grid gap-4">
              <h2 className="font-bold">Média por critério, de 0 a 200</h2>
              <Bars label="Média por critério" color="violet" max={200} bars={enemCriteria.map((name, i) => ({ label: name, value: average(graded.map(({ scores }) => scores[i]!)), text: String(average(graded.map(({ scores }) => scores[i]!))) }))} />
            </div>
          </div>
        </>
      )}
      <Section title="Redações" onAdd={() => create('essay')}>
        <Rows label="Redações">
          {essays.toReversed().map((essay) => (
            <Row key={essay.id} title={essay.theme} icon={PenLine} color="violet" meta={formatDay(essay.day, today)} end={<span className="shrink-0 font-bold">{formatScore(essay)}</span>} onOpen={() => open(essay.id)} />
          ))}
        </Rows>
      </Section>
    </>
  )
}
