import { useState } from 'react'
import { formatDay, plusDays, useToday, weekOf } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { useSettings } from '../../shared/db/settings.ts'
import { Bars, Pills, Row, Rows, Section, Stat, Stats } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useWeekStart } from '../../shared/weekStart.ts'
import { City } from './City.tsx'
import { Pomodoro } from './Pomodoro.tsx'
import { pomodoroDefaults, SETTINGS_KEY } from './pomodoro.ts'
import { formatMinutes, minutesBySubject, minutesByWeek, total } from './study.ts'

const periods = { week: 'Esta semana', month: '30 dias', all: 'Tudo' }
const types = { focus: 'Foco', review: 'Revisão', other: 'Estudo' }
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })

export function FocusTab() {
  const settings = useSettings(SETTINGS_KEY, pomodoroDefaults)
  const sessions = useItems('session')
  const subjects = useItems('subject')
  const today = useToday()
  const weekStartsOn = useWeekStart()
  const { open, create } = useDialogs()
  const [period, setPeriod] = useState<keyof typeof periods>('week')
  if (!settings || !sessions || !subjects) return null

  const weekStart = weekOf(today, weekStartsOn)
  const from = { week: weekStart, month: plusDays(today, -29), all: '' }[period]
  const weeks = minutesByWeek(sessions, today, 8, weekStartsOn)
  // Sem as semanas vazias de antes do primeiro registro.
  const charted = weeks.slice(Math.min(6, Math.max(0, weeks.findIndex(({ minutes }) => minutes > 0))))
  const bySubject = minutesBySubject(sessions.filter(({ day }) => day >= from), subjects)
  const recent = sessions.toSorted((a, b) => (a.start < b.start ? 1 : -1)).slice(0, 8)

  return (
    <>
      <Pomodoro settings={settings} subjects={subjects} />
      <Section title="Horas de estudo" onAdd={() => create('session')} addLabel="Registrar">
        {sessions.length === 0 ? (
          <p className="card text-muted">Termine um foco, revise cartões ou registre um estudo feito fora do app. As horas aparecem aqui.</p>
        ) : (
          <>
            <Stats>
              <Stat label="Hoje" value={formatMinutes(total(sessions.filter(({ day }) => day === today)))} />
              <Stat label="Esta semana" value={formatMinutes(weeks.at(-1)!.minutes)} />
              <Stat label="Semana passada" value={formatMinutes(weeks.at(-2)!.minutes)} />
              <Stat label="Desde o começo" value={formatMinutes(total(sessions))} />
            </Stats>
            <City minutes={total(sessions)} />
            <div className="mt-3 grid items-start gap-3 lg:grid-cols-2">
              <div className="card grid gap-4">
                <h3 className="font-bold">Por semana</h3>
                <Bars
                  label="Horas por semana"
                  color="cyan"
                  bars={charted.map((week, i) => ({
                    label: i === charted.length - 1 ? 'Esta semana' : `${shortDate.format(new Date(`${week.from}T12:00`))} a ${shortDate.format(new Date(`${week.to}T12:00`))}`,
                    value: week.minutes,
                    text: formatMinutes(week.minutes),
                  }))}
                />
              </div>
              <div className="card grid gap-4">
                <h3 className="font-bold">Por matéria</h3>
                <Pills label="Período" options={periods} value={period} onChange={setPeriod} />
                {bySubject.length === 0 ? <p className="text-muted">Nada neste período.</p> : <Bars label="Horas por matéria" color="cyan" bars={bySubject.map(({ name, minutes }) => ({ label: name, value: minutes, text: formatMinutes(minutes) }))} />}
              </div>
            </div>
            <h3 className="mt-6 mb-3 font-bold">Últimos registros</h3>
            <Rows label="Últimos registros">
              {recent.map((session) => (
                <Row
                  key={session.id}
                  title={subjects.find(({ id }) => id === session.parentId)?.name ?? types[session.type]}
                  meta={`${formatDay(session.day, today)}, ${types[session.type].toLowerCase()}`}
                  end={<span className="shrink-0 font-bold">{formatMinutes(session.minutes)}</span>}
                  onOpen={() => open(session.id)}
                />
              ))}
            </Rows>
          </>
        )}
      </Section>
    </>
  )
}
