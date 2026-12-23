import { endOfMonth, endOfYear, parseISO, startOfMonth, startOfYear } from 'date-fns'
import { ChevronLeft, ChevronRight } from '../../shared/icons.tsx'
import { useState } from 'react'
import { dayOf } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { Bars, IconButton, Pills, Stat, Stats } from '../../shared/ui.tsx'
import { summary, type Records } from './progress.ts'

const sizes = { month: 'Mês', year: 'Ano' }
const names = {
  month: new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }),
  year: new Intl.DateTimeFormat('pt-BR', { year: 'numeric' }),
  short: new Intl.DateTimeFormat('pt-BR', { month: 'long' }),
  day: new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }),
}
const hours = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}`)

export function ReviewTab({ records, today }: { records: Records; today: string }) {
  const [size, setSize] = useState<keyof typeof sizes>('month')
  const [at, setAt] = useState(today)
  const notes = useItems('note') ?? []
  const exercises = useItems('exercise') ?? []
  const date = parseISO(at)
  const [from, to] = size === 'month' ? [dayOf(startOfMonth(date)), dayOf(endOfMonth(date))] : [dayOf(startOfYear(date)), dayOf(endOfYear(date))]
  const inside = (day: string) => day >= from && day <= to
  const { tasks, habits, minutes, xp, activeDays, best } = summary(records, from, to)
  const written = notes.filter(({ createdAt }) => inside(dayOf(createdAt))).length
  const moved = exercises.filter(({ day }) => inside(day)).reduce((sum, item) => sum + item.minutes, 0)

  const months = Array.from({ length: 12 }, (_, i) => new Date(date.getFullYear(), i, 1))
    .filter((month) => dayOf(month) <= today)
    .map((month) => ({ label: names.short.format(month), value: summary(records, dayOf(month), dayOf(endOfMonth(month))).xp }))

  const move = (direction: number) => setAt(dayOf(size === 'month' ? new Date(date.getFullYear(), date.getMonth() + direction, 1) : new Date(date.getFullYear() + direction, 0, 1)))

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <IconButton label="Anterior" icon={ChevronLeft} onClick={() => move(-1)} />
        <IconButton label="Próximo" icon={ChevronRight} disabled={to >= today} onClick={() => move(1)} />
        <h2 className="heading flex-1 first-letter:uppercase">{names[size].format(date)}</h2>
        <Pills label="Período" options={sizes} value={size} onChange={setSize} />
      </div>
      {activeDays === 0 && written === 0 && moved === 0 ? (
        <p className="card mt-4 text-muted">Nada registrado neste período.</p>
      ) : (
        <>
          <Stats>
            <Stat label="Tarefas concluídas" value={tasks.toLocaleString('pt-BR')} />
            <Stat label="Tempo de estudo" value={hours(minutes)} />
            <Stat label="Hábitos feitos" value={habits.toLocaleString('pt-BR')} />
            <Stat label="Dias ativos" value={activeDays} />
            <Stat label="XP" value={xp.toLocaleString('pt-BR')} />
            {written > 0 && <Stat label="Notas escritas" value={written} />}
            {moved > 0 && <Stat label="Atividade física" value={hours(moved)} />}
          </Stats>
          {best && (
            <p className="card mt-3">
              <span className="text-muted">Seu melhor dia: </span>
              <strong>{names.day.format(parseISO(best.day))}</strong>, com {best.xp} XP.
            </p>
          )}
          {size === 'year' && (
            <div className="card mt-3 grid gap-4">
              <h3 className="font-bold">XP por mês</h3>
              <Bars label="XP por mês" color="amber" bars={months.map(({ label, value }) => ({ label, value, text: value.toLocaleString('pt-BR') }))} />
            </div>
          )}
        </>
      )}
    </>
  )
}
