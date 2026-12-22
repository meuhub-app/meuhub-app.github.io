import { plusDays, weekOf } from '../../shared/dates.ts'
import { useWeekStart } from '../../shared/weekStart.ts'

const date = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' })
const month = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
/** Uma cor só, do claro ao forte. */
const levels = ['bg-raised', 'bg-amber/35', 'bg-amber/65', 'bg-amber']

interface HeatmapProps {
  today: string
  weeks: number
  /** De 0 (nada) a 3 (tudo). */
  level: (day: string) => number
  /** O que aconteceu no dia, por extenso. */
  text: (day: string) => string
  label: string
  legend?: boolean
}

/** Calendário de calor: uma coluna por semana. */
export function Heatmap({ today, weeks, level, text, label, legend }: HeatmapProps) {
  const weekStartsOn = useWeekStart()
  const first = plusDays(weekOf(today, weekStartsOn), (1 - weeks) * 7)
  const columns = Array.from({ length: weeks }, (_, i) => plusDays(first, i * 7))
  const names = columns.map((week) => month.format(new Date(`${week}T12:00`)).replace('.', ''))
  return (
    <div>
      <div role="img" aria-label={label} className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1rem))` }}>
        {columns.map((week, i) => {
          // O nome precisa de umas três colunas para caber sem encostar no próximo.
          const named = names[i] !== names[i - 1] && names[i] === names[i + 2]
          return (
            <div key={week} className="grid grid-cols-1 gap-[3px]">
              <span className="h-4 text-xs whitespace-nowrap text-muted">{named && names[i]}</span>
              {Array.from({ length: 7 }, (_, d) => plusDays(week, d)).map((day) =>
                day > today ? <span key={day} className="aspect-square" /> : <span key={day} title={`${date.format(new Date(`${day}T12:00`))}: ${text(day)}`} className={`aspect-square rounded-[4px] ${levels[level(day)]}`} />,
              )}
            </div>
          )
        })}
      </div>
      {legend && (
        <p aria-hidden className="mt-3 flex items-center gap-1.5 text-sm text-muted">
          menos
          {levels.map((paint) => (
            <span key={paint} className={`size-3.5 rounded-[4px] ${paint}`} />
          ))}
          mais
        </p>
      )}
    </div>
  )
}
