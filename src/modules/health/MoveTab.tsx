import { Dumbbell, Play, Square } from '../../shared/icons.tsx'
import { useEffect, useState } from 'react'
import { formatDay, plusDays, weekOf } from '../../shared/dates.ts'
import { createItem, useItems } from '../../shared/db/items.ts'
import { Bars, Row, Rows, Section, Stat, Stats } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useWeekStart } from '../../shared/weekStart.ts'
import { formatHours } from './health.ts'
import { STEP_SECONDS, stretches } from './stretches.ts'

export function MoveTab({ today }: { today: string }) {
  const exercises = useItems('exercise')
  const { open, create } = useDialogs()
  const weekStartsOn = useWeekStart()
  if (!exercises) return null
  const total = (from: string, to: string) => exercises.filter(({ day }) => day >= from && day <= to).reduce((sum, { minutes }) => sum + minutes, 0)
  const week = weekOf(today, weekStartsOn)
  const days = Array.from({ length: 7 }, (_, i) => plusDays(today, i - 6))
  return (
    <>
      <Break today={today} />
      <Section title="Atividade física" onAdd={() => create('exercise')} addLabel="Anotar">
        {exercises.length === 0 ? (
          <p className="card text-muted">Anote treinos, caminhadas, jogos e aulas de educação física.</p>
        ) : (
          <>
            <Stats>
              <Stat label="Esta semana" value={formatHours(total(week, plusDays(week, 6)))} />
              <Stat label="Semana passada" value={formatHours(total(plusDays(week, -7), plusDays(week, -1)))} />
            </Stats>
            <div className="mt-3 grid items-start gap-3 lg:grid-cols-2">
              <div className="card grid gap-4">
                <h3 className="font-bold">Últimos 7 dias</h3>
                <Bars label="Minutos por dia" color="pink" bars={days.map((day) => ({ label: formatDay(day, today), value: total(day, day), text: formatHours(total(day, day)) }))} />
              </div>
              <Rows label="Atividades">
                {exercises
                  .toSorted((a, b) => (a.day < b.day ? 1 : -1))
                  .slice(0, 20)
                  .map((item) => (
                    <Row key={item.id} title={item.type} icon={Dumbbell} color="pink" meta={formatDay(item.day, today)} end={<span className="shrink-0 font-bold">{formatHours(item.minutes)}</span>} onOpen={() => open(item.id)} />
                  ))}
              </Rows>
            </div>
          </>
        )}
      </Section>
    </>
  )
}

/** Pausa guiada: um movimento de cada vez, contado pelo horário de início. */
function Break({ today }: { today: string }) {
  const [start, setStart] = useState(0)
  const [now, setNow] = useState(0)
  const [message, setMessage] = useState('')
  const [save, error] = useSave()
  const passed = Math.max(0, Math.floor((now - start) / 1000))
  const total = stretches.length * STEP_SECONDS
  const index = Math.floor(passed / STEP_SECONDS)
  const step = start > 0 ? stretches[index] : undefined
  const ended = start > 0 && passed >= total

  useEffect(() => {
    if (start === 0 || ended) return
    const tick = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(tick)
  }, [start, ended])

  async function register() {
    if (await save(createItem('exercise', { day: today, type: 'Alongamento', minutes: Math.round(total / 60), notes: '' }))) {
      setMessage('Pausa anotada.')
      setStart(0)
    }
  }

  return (
    <section aria-label="Pausa de tela" className="on-bright mt-4 grid gap-3 rounded-[1.75rem] bg-pink p-5 md:p-7">
      <h2 className="heading">Pausa de tela</h2>
      <div aria-live="polite" className="min-h-19">
        {ended ? (
          <p className="text-xl font-bold">Pronto. Uma pausa a cada hora já ajuda.</p>
        ) : step ? (
          <>
            <p className="text-xl font-bold">
              {index + 1} de {stretches.length}: {step.title}
            </p>
            <p className="mt-1 max-w-prose font-medium">{step.text}</p>
          </>
        ) : (
          <p className="max-w-prose font-medium">{message || 'Três minutos de movimentos leves, um de cada vez. Pare se algo doer.'}</p>
        )}
      </div>
      {step && !ended && (
        <p role="timer" className="text-4xl font-extrabold tracking-[-0.04em] tabular-nums">
          {STEP_SECONDS - (passed % STEP_SECONDS)} s
        </p>
      )}
      <p role="alert" className="font-semibold text-danger empty:hidden">
        {error}
      </p>
      <div className="flex flex-wrap gap-2">
        {ended ? (
          <>
            <button type="button" onClick={register} className="button button-primary">
              Anotar 3 min de alongamento
            </button>
            <button type="button" onClick={() => setStart(0)} className="button">
              Só fechar
            </button>
          </>
        ) : start > 0 ? (
          <button type="button" onClick={() => setStart(0)} className="button">
            <Square size={18} aria-hidden />
            Parar
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMessage('')
              setNow(Date.now())
              setStart(Date.now())
            }}
            className="button button-primary"
          >
            <Play size={20} aria-hidden />
            Começar a pausa
          </button>
        )}
      </div>
    </section>
  )
}
