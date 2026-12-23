import { ChevronRight, Flame } from '../../shared/icons.tsx'
import { backgrounds } from '../../shared/colors.ts'
import { plusDays, weekOf } from '../../shared/dates.ts'
import { Empty, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useWeekStart } from '../../shared/weekStart.ts'
import { markHabit } from './habits.ts'
import { inWeek, isDaily, streak, streakText, type Habit } from './streak.ts'

const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
const full = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

export function HabitsTab({ habits, done, today }: { habits: Habit[]; done: Map<string, Set<string>>; today: string }) {
  const { open, create } = useDialogs()
  const [save, error] = useSave()
  const weekStartsOn = useWeekStart()
  if (habits.length === 0) {
    return (
      <Empty title="Comece com um hábito pequeno" text="Ler 10 minutos, arrumar a cama, treinar 3 vezes por semana. Marcar todo dia cria uma sequência, e uma folga por semana não quebra ela.">
        <button type="button" onClick={() => create('habit')} className="button button-primary">
          Criar hábito
        </button>
      </Empty>
    )
  }
  const days = Array.from({ length: 7 }, (_, i) => plusDays(today, i - 6))
  return (
    <Section title="Últimos 7 dias" onAdd={() => create('habit')}>
      <p role="alert" className="font-semibold text-danger not-empty:mb-3">
        {error}
      </p>
      <ul className="grid gap-3 lg:grid-cols-2">
        {habits.map((habit) => {
          const own = done.get(habit.id) ?? new Set<string>()
          const count = streak(habit, own, today, weekStartsOn)
          return (
            <li key={habit.id} className="card p-1.5! md:p-3!">
              <button type="button" onClick={() => open(habit.id)} className="flex min-h-11 w-full items-center gap-2 rounded-2xl px-3 py-1.5 text-left">
                <span className="min-w-0 flex-1">
                  <span className="block text-lg leading-tight font-bold wrap-anywhere">{habit.name}</span>
                  <span className="text-sm text-muted">{isDaily(habit) ? 'Todo dia' : `${inWeek(own, weekOf(today, weekStartsOn))} de ${habit.target} nesta semana`}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 font-bold">
                  <Flame size={18} aria-hidden />
                  {streakText(habit, count)}
                </span>
                <ChevronRight size={20} aria-hidden className="shrink-0 text-muted" />
              </button>
              <div role="group" aria-label={`Marcar: ${habit.name}`} className="mt-1 grid grid-cols-7">
                {days.map((day) => {
                  const marked = own.has(day)
                  const date = new Date(`${day}T12:00`)
                  return (
                    <button key={day} type="button" aria-pressed={marked} aria-label={full.format(date)} onClick={() => save(markHabit(habit.id, day, !marked))} className="grid min-h-15 min-w-0 justify-items-center gap-1 rounded-2xl py-1.5">
                      <span className={`text-xs ${day === today ? 'font-bold' : 'text-muted'}`}>{day === today ? 'hoje' : weekday.format(date).replace('.', '')}</span>
                      <span className={`grid size-8 place-items-center rounded-full text-sm font-bold ${marked ? `text-on-bright ${backgrounds[habit.color]}` : `bg-raised ${day === today ? 'outline-2 -outline-offset-2 outline-ink' : ''}`}`}>{date.getDate()}</span>
                    </button>
                  )
                })}
              </div>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
