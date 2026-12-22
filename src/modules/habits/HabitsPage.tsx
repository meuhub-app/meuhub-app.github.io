import { useToday } from '../../shared/dates.ts'
import { Dialogs, type Forms } from '../../shared/Dialogs.tsx'
import { useItems } from '../../shared/db/items.ts'
import { Screen } from '../../shared/Screen.tsx'
import { useTab } from '../../shared/useTab.tsx'
import { doneDays, useRecords } from './habits.ts'
import { HabitDetails } from './HabitDetails.tsx'
import { HabitsTab } from './HabitsTab.tsx'
import { ProgressTab } from './ProgressTab.tsx'
import { ReviewTab } from './ReviewTab.tsx'
import { isDaily } from './streak.ts'

const tabs = { hoje: 'Hábitos', evolucao: 'Evolução', retrospectiva: 'Retrospectiva' }

export function Component() {
  const [tab, nav] = useTab(tabs)
  const today = useToday()
  const habits = useItems('habit')
  const logs = useItems('habitLog')
  const records = useRecords()
  if (!habits || !logs || !records) return null
  const done = doneDays(logs)
  const daily = habits.filter(isDaily)
  const doneToday = habits.filter(({ id }) => done.get(id)?.has(today)).length

  const forms: Forms = {
    habit: {
      create: 'Novo hábito',
      fields: [
        { name: 'name', label: 'Hábito', type: 'text' },
        { name: 'color', label: 'Cor', type: 'color' },
        { name: 'target', label: 'Vezes por semana', type: 'choice', whole: true, options: { 7: 'Todo dia', 6: '6 vezes', 5: '5 vezes', 4: '4 vezes', 3: '3 vezes', 2: '2 vezes', 1: '1 vez' }, half: true },
        { name: 'restDays', label: 'Folgas por semana', type: 'choice', whole: true, options: { 0: 'Nenhuma', 1: '1 dia', 2: '2 dias', 3: '3 dias' }, half: true, when: ({ target }) => target === 7 },
      ],
      start: () => ({ name: '', color: 'amber', target: 7, restDays: 1, since: today }),
      extra: (habit) => <HabitDetails habit={habit} done={done.get(habit.id) ?? new Set()} today={today} />,
    },
  }

  return (
    <Screen title="Hábitos" text={habits.length === 0 ? 'Um pouco por dia' : `${doneToday} de ${habits.length} feitos hoje`} cover={{ color: 'amber', art: 'habits' }}>
      {nav}
      {tab === 'hoje' && <HabitsTab habits={habits} done={done} today={today} />}
      {tab === 'evolucao' && <ProgressTab habits={habits} daily={daily} done={done} records={records} today={today} />}
      {tab === 'retrospectiva' && <ReviewTab records={records} today={today} />}
      <Dialogs forms={forms} />
    </Screen>
  )
}
