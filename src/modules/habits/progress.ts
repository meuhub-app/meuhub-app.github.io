import { differenceInCalendarDays, parseISO } from 'date-fns'
import { dayOf, plusDays, weekOf } from '../../shared/dates.ts'

/** Só o que conta para XP, missões e conquistas. Nada disso é guardado: sai sempre dos próprios registros. */
export interface Records {
  /** Momento em que cada tarefa foi concluída. */
  tasks: string[]
  /** Dia de cada hábito feito. */
  habits: { day: string; habit: string | null }[]
  sessions: { day: string; minutes: number; type: string }[]
}

export const XP_LIMIT = 100
export const XP = { task: 10, habit: 5, minutes: 2 }

/** Desmarcar tira o registro, e com ele o XP. Marcar de novo é o mesmo registro: não dá em dobro. */
export function xpByDay({ tasks, habits, sessions }: Records) {
  const days = new Map<string, number>()
  const minutes = new Map<string, number>()
  const add = (day: string, amount: number) => days.set(day, (days.get(day) ?? 0) + amount)
  for (const moment of tasks) add(dayOf(moment), XP.task)
  for (const { day } of habits) add(day, XP.habit)
  for (const session of sessions) minutes.set(session.day, (minutes.get(session.day) ?? 0) + session.minutes)
  for (const [day, amount] of minutes) add(day, Math.floor(amount / XP.minutes))
  for (const [day, amount] of days) days.set(day, Math.min(XP_LIMIT, amount))
  return days
}

/** O nível 2 pede 100 XP, o 3 pede mais 200, o 4 mais 300... */
export function levelOf(xp: number) {
  let level = 1
  let from = 0
  while (xp >= from + level * 100) {
    from += level * 100
    level++
  }
  return { level, done: xp - from, size: level * 100 }
}

export interface Goal {
  id: string
  title: string
  value: number
  goal: number
}

export function achievements(records: Records, bestDaily: number, level: number): Goal[] {
  const hours = Math.floor(records.sessions.reduce((sum, { minutes }) => sum + minutes, 0) / 60)
  const list = (id: string, value: number, goals: [number, string][]) => goals.map(([goal, title]) => ({ id: `${id}-${goal}`, title, value, goal }))
  return [
    ...list('tasks', records.tasks.length, [[1, 'Primeira tarefa concluída'], [10, '10 tarefas concluídas'], [50, '50 tarefas concluídas'], [200, '200 tarefas concluídas'], [1000, '1.000 tarefas concluídas']]),
    ...list('streak', bestDaily, [[7, '7 dias seguidos em um hábito'], [30, '30 dias seguidos em um hábito'], [100, '100 dias seguidos em um hábito']]),
    ...list('study', hours, [[1, 'Primeira hora de estudo'], [10, '10 horas de estudo'], [50, '50 horas de estudo'], [200, '200 horas de estudo']]),
    ...list('habits', records.habits.length, [[20, '20 hábitos feitos'], [100, '100 hábitos feitos'], [500, '500 hábitos feitos']]),
    ...list('level', level, [[5, 'Nível 5'], [10, 'Nível 10'], [20, 'Nível 20']]),
  ]
}

/** Três missões por dia e uma por semana. A escolha vem da data: é a mesma em todos os aparelhos. */
export function missions(records: Records, dailyHabits: string[], today: string, weekStartsOn: 0 | 1) {
  const week = weekOf(today, weekStartsOn)
  const tasks = records.tasks.map((moment) => new Date(moment)).map((date) => ({ day: dayOf(date), hour: date.getHours() }))
  const todayTasks = tasks.filter(({ day }) => day === today)
  const sessions = records.sessions.filter(({ day }) => day === today)
  const habits = new Set(records.habits.filter(({ day }) => day === today).map(({ habit }) => habit))
  const minutes = (list: Records['sessions']) => list.reduce((sum, session) => sum + session.minutes, 0)

  const daily: Goal[] = [
    { id: 'tasks-3', title: 'Concluir 3 tarefas', value: todayTasks.length, goal: 3 },
    { id: 'study-25', title: 'Estudar 25 minutos', value: minutes(sessions), goal: 25 },
    ...(dailyHabits.length > 0 ? [{ id: 'habits', title: 'Fazer todos os hábitos diários', value: dailyHabits.filter((id) => habits.has(id)).length, goal: dailyHabits.length }] : []),
    { id: 'early', title: 'Concluir uma tarefa antes do meio-dia', value: todayTasks.filter(({ hour }) => hour < 12).length, goal: 1 },
    { id: 'twice', title: 'Estudar em 2 momentos do dia', value: sessions.length, goal: 2 },
    { id: 'tasks-5', title: 'Concluir 5 tarefas', value: todayTasks.length, goal: 5 },
    { id: 'review', title: 'Revisar cartões ou a matéria', value: sessions.filter(({ type }) => type === 'review').length, goal: 1 },
  ]
  const inWeek = (day: string) => day >= week && day <= plusDays(week, 6)
  const weekSessions = records.sessions.filter(({ day }) => inWeek(day))
  const weekly: Goal[] = [
    { id: 'week-tasks', title: 'Concluir 15 tarefas nesta semana', value: tasks.filter(({ day }) => inWeek(day)).length, goal: 15 },
    { id: 'week-days', title: 'Estudar em 4 dias desta semana', value: new Set(weekSessions.map(({ day }) => day)).size, goal: 4 },
    { id: 'week-hours', title: 'Somar 180 minutos de estudo nesta semana', value: minutes(weekSessions), goal: 180 },
  ]
  const number = (day: string) => differenceInCalendarDays(parseISO(day), parseISO('2026-01-01'))
  const start = number(today)
  return {
    // De 2 em 2, para não repetir quase tudo de um dia para o outro.
    daily: [0, 1, 2].map((i) => daily[(((start * 2 + i) % daily.length) + daily.length) % daily.length]),
    weekly: weekly[((Math.floor(number(week) / 7) % weekly.length) + weekly.length) % weekly.length],
  }
}

/** Os números de um período, para a retrospectiva. */
export function summary(records: Records, from: string, to: string) {
  const inside = (day: string) => day >= from && day <= to
  const xp = [...xpByDay(records)].filter(([day]) => inside(day))
  const best = xp.toSorted((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]
  return {
    tasks: records.tasks.filter((moment) => inside(dayOf(moment))).length,
    habits: records.habits.filter(({ day }) => inside(day)).length,
    minutes: records.sessions.filter(({ day }) => inside(day)).reduce((sum, { minutes }) => sum + minutes, 0),
    xp: xp.reduce((sum, [, amount]) => sum + amount, 0),
    activeDays: xp.length,
    best: best ? { day: best[0], xp: best[1] } : null,
  }
}
