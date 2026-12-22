import { Check, Medal, Target } from 'lucide-react'
import { useEffect } from 'react'
import { formatDay, plusDays } from '../../shared/dates.ts'
import { saveSettings, useSettings } from '../../shared/db/settings.ts'
import { plural } from '../../shared/text.ts'
import { Meter, Row, Rows, Section, Stat, Stats } from '../../shared/ui.tsx'
import { useWeekStart } from '../../shared/weekStart.ts'
import { Heatmap } from './Heatmap.tsx'
import { achievements, levelOf, missions, XP, XP_LIMIT, xpByDay, type Goal, type Records } from './progress.ts'
import { bestStreak, type Habit } from './streak.ts'

interface ProgressTabProps {
  habits: Habit[]
  daily: Habit[]
  done: Map<string, Set<string>>
  records: Records
  today: string
}

const WEEKS = 17
const nothing: Record<string, string> = {}

export function ProgressTab({ habits, daily, done, records, today }: ProgressTabProps) {
  const weekStartsOn = useWeekStart()
  const won = useSettings('achievements', nothing)
  const days = xpByDay(records)
  const total = [...days.values()].reduce((sum, xp) => sum + xp, 0)
  const { level, done: inLevel, size } = levelOf(total)
  const best = Math.max(0, ...daily.map((habit) => bestStreak(habit, done.get(habit.id) ?? new Set(), weekStartsOn)))
  const goals = achievements(records, best, level)
  const fresh = won ? goals.filter(({ id, value, goal }) => value >= goal && !won[id]).map(({ id }) => id) : []
  const list = missions(records, daily.map(({ id }) => id), today, weekStartsOn)

  // Conquista ganha fica com a data, mesmo se depois os registros forem apagados.
  const news = fresh.join()
  useEffect(() => {
    if (news) saveSettings('achievements', nothing, Object.fromEntries(news.split(',').map((id) => [id, today]))).catch(console.error)
  }, [news, today])

  const count = (day: string) => habits.filter(({ id }) => done.get(id)?.has(day)).length
  const activeDays = Array.from({ length: WEEKS * 7 }, (_, i) => plusDays(today, -i)).filter((day) => days.has(day)).length

  return (
    <>
      <section aria-label="Nível" className="on-bright mt-4 grid gap-3 rounded-[1.75rem] bg-amber p-5 md:p-7">
        <p className="flex items-end justify-between gap-4">
          <span className="text-4xl font-extrabold tracking-[-0.04em]">Nível {level}</span>
          <span className="font-semibold">
            {inLevel} de {size} XP
          </span>
        </p>
        <div role="img" aria-label={`${inLevel} de ${size} XP para o próximo nível`} className="h-3 overflow-hidden rounded-full bg-ink/20">
          <div className="h-full rounded-full bg-ink" style={{ width: `${(inLevel / size) * 100}%` }} />
        </div>
        <p className="text-sm font-medium">
          {XP.task} XP por tarefa, {XP.habit} por hábito e 1 a cada {XP.minutes} minutos de estudo, até {XP_LIMIT} por dia.
        </p>
      </section>
      <Stats>
        <Stat label="XP hoje" value={`${days.get(today) ?? 0} de ${XP_LIMIT}`} />
        <Stat label="XP total" value={total.toLocaleString('pt-BR')} />
        <Stat label="Maior sequência" value={plural(best, 'dia', 'dias')} />
        <Stat label="Conquistas" value={`${goals.filter(({ id, value, goal }) => won?.[id] || value >= goal).length} de ${goals.length}`} />
      </Stats>
      <Section title="Missões">
        <Rows label="Missões">
          {[...list.daily, list.weekly].map((mission) => (
            <GoalRow key={mission.id} goal={mission} icon={Target} />
          ))}
        </Rows>
      </Section>
      <Section title="Calendário de calor">
        <div className="card">
          <p className="mb-4 text-muted">Quanto mais forte a cor, mais XP naquele dia. {plural(activeDays, 'dia ativo', 'dias ativos')} em 4 meses.</p>
          <Heatmap
            today={today}
            weeks={WEEKS}
            legend
            label={`${activeDays} dias ativos nos últimos 4 meses`}
            level={(day) => {
              const xp = days.get(day) ?? 0
              return xp === 0 ? 0 : xp < 30 ? 1 : xp < 70 ? 2 : 3
            }}
            text={(day) => `${days.get(day) ?? 0} XP${habits.length > 0 ? `, ${count(day)} de ${habits.length} hábitos` : ''}`}
          />
        </div>
      </Section>
      <Section title="Conquistas">
        <Rows label="Conquistas">
          {goals
            .toSorted((a, b) => Number(Boolean(won?.[b.id])) - Number(Boolean(won?.[a.id])))
            .map((goal) => (
              <GoalRow key={goal.id} goal={goal} icon={Medal} since={won?.[goal.id]} today={today} />
            ))}
        </Rows>
      </Section>
    </>
  )
}

function GoalRow({ goal: { title, value, goal }, icon: Icon, since, today }: { goal: Goal; icon: typeof Medal; since?: string; today?: string }) {
  const complete = Boolean(since) || value >= goal
  const shown = Math.min(value, goal).toLocaleString('pt-BR')
  return (
    <Row
      title={title}
      lead={
        <span className={`grid size-10.5 shrink-0 place-items-center rounded-full ${complete ? 'bg-done text-on-bright' : 'bg-raised text-muted'}`}>
          {complete ? <Check size={20} strokeWidth={3} aria-hidden /> : <Icon size={20} aria-hidden />}
        </span>
      }
      meta={complete ? since && today ? `Ganha ${formatDay(since, today)}` : 'Feita' : <Meter value={value} max={goal} color="amber" label={`${shown} de ${goal}`} />}
      end={complete ? undefined : <span className="shrink-0 text-sm font-semibold text-muted">{`${shown} de ${goal.toLocaleString('pt-BR')}`}</span>}
    />
  )
}
