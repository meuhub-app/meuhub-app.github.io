import { Flame } from '../../shared/icons.tsx'
import { useToday } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { useWeekStart } from '../../shared/weekStart.ts'
import { doneDays, useRecords } from './habits.ts'
import { levelOf, xpByDay } from './progress.ts'
import { streak, streakText } from './streak.ts'

export default function HabitsCard() {
  const today = useToday()
  const weekStartsOn = useWeekStart()
  const habits = useItems('habit') ?? []
  const done = doneDays(useItems('habitLog') ?? [])
  const records = useRecords()
  const level = records ? levelOf([...xpByDay(records).values()].reduce((sum, xp) => sum + xp, 0)).level : 1
  const best = habits.map((habit) => ({ habit, count: streak(habit, done.get(habit.id) ?? new Set(), today, weekStartsOn) })).toSorted((a, b) => b.count - a.count)[0]
  return (
    <HomeCard to="/habitos" title="Hábitos" icon={Flame} color="amber" value={habits.length === 0 ? 'Crie o primeiro' : `${habits.filter(({ id }) => done.get(id)?.has(today)).length} de ${habits.length} hoje`}>
      {best && best.count > 1 ? `${best.habit.name}: ${streakText(best.habit, best.count)}` : `Nível ${level}`}
    </HomeCard>
  )
}
