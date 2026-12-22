import { Link } from 'react-router'
import { formatDay, useToday } from '../../shared/dates.ts'
import { updateItem, useItems } from '../../shared/db/items.ts'
import { saveSettings, useSettings } from '../../shared/db/settings.ts'
import { plural } from '../../shared/text.ts'
import { Check, Empty, Pills, Row, Rows, Section } from '../../shared/ui.tsx'
import { useSave } from '../../shared/useSave.ts'
import { makePlan, type Planned } from './plan.ts'
import { pomodoroDefaults, SETTINGS_KEY } from './pomodoro.ts'

const paces = { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5' }

export function PlanTab() {
  const exams = useItems('assessment')
  const subjects = useItems('subject')
  const settings = useSettings(SETTINGS_KEY, pomodoroDefaults)
  const today = useToday()
  const [save, error] = useSave()
  if (!exams || !subjects || !settings) return null
  const { days, left } = makePlan(exams, today, settings.perDay)

  if (days.length === 0) {
    return (
      <Empty title="Nada para distribuir" text="Em Escola, abra uma prova e escreva “O que cai”. O plano espalha esses conteúdos pelos dias até a véspera e se refaz sozinho se você atrasar.">
        <Link to="/escola?aba=provas" className="button button-primary">
          Ver as provas
        </Link>
      </Empty>
    )
  }

  function finish({ exam, content }: Planned) {
    save(updateItem<'assessment'>(exam.id, { contents: exam.contents.map((item) => (item.id === content.id ? { ...item, done: true } : item)) }))
  }

  return (
    <>
      <div className="card mt-4 grid gap-3">
        <h2 className="font-bold">Conteúdos por dia, no máximo</h2>
        <Pills label="Conteúdos por dia" options={paces as Record<string, string>} value={String(settings.perDay)} onChange={(perDay) => save(saveSettings(SETTINGS_KEY, pomodoroDefaults, { perDay: Number(perDay) }))} />
        <p className="text-sm text-muted">Marque o que já estudou. O que ficar para trás volta para os próximos dias.</p>
      </div>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      {left.length > 0 && (
        <div role="status" className="notice mt-4">
          <p className="font-bold">
            {plural(left.length, 'conteúdo não cabe', 'conteúdos não cabem')} antes da prova: {left.map(({ content }) => content.title).join(', ')}.
          </p>
          <p>Aumente os conteúdos por dia ou escolha o que é mais importante.</p>
        </div>
      )}
      {days.map(({ day, items }) => (
        <Section key={day} title={formatDay(day, today).replace(/^./, (letter) => letter.toUpperCase())}>
          <Rows label={formatDay(day, today)}>
            {items.map((planned) => {
              const { exam, content } = planned
              const subject = subjects.find(({ id }) => id === exam.parentId)
              return (
                <Row
                  key={content.id}
                  title={content.title}
                  lead={<Check checked={false} onChange={() => finish(planned)} label={`Estudei: ${content.title}`} />}
                  meta={`${exam.title}${subject ? `, ${subject.name}` : ''} (${formatDay(exam.day, today)})`}
                />
              )
            })}
          </Rows>
        </Section>
      ))}
    </>
  )
}
