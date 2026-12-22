import { plusDays } from '../../shared/dates.ts'
import { plural } from '../../shared/text.ts'
import { Stat, Stats } from '../../shared/ui.tsx'
import { useWeekStart } from '../../shared/weekStart.ts'
import { Heatmap } from './Heatmap.tsx'
import { bestStreak, streak, streakText, type Habit } from './streak.ts'

export function HabitDetails({ habit, done, today }: { habit: Habit; done: Set<string>; today: string }) {
  const weekStartsOn = useWeekStart()
  const month = Array.from({ length: 30 }, (_, i) => plusDays(today, -i)).filter((day) => done.has(day)).length
  return (
    <div>
      <Stats>
        <Stat label="Sequência" value={streakText(habit, streak(habit, done, today, weekStartsOn))} />
        <Stat label="A maior" value={streakText(habit, bestStreak(habit, done, weekStartsOn))} />
        <Stat label="Em 30 dias" value={plural(month, 'vez', 'vezes')} />
        <Stat label="Desde o começo" value={plural(done.size, 'vez', 'vezes')} />
      </Stats>
      <h3 className="mt-5 mb-2 font-semibold">Últimos 4 meses</h3>
      <Heatmap today={today} weeks={17} level={(day) => (done.has(day) ? 3 : 0)} text={(day) => (done.has(day) ? 'feito' : 'não feito')} label={`${habit.name}: ${plural(done.size, 'dia feito', 'dias feitos')}`} />
    </div>
  )
}
