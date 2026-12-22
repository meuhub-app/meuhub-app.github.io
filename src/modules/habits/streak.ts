import { plusDays, weekOf } from '../../shared/dates.ts'
import type { Item } from '../../shared/db/items.ts'

export type Habit = Item<'habit'>
type Rule = Pick<Habit, 'target' | 'restDays'>
export const isDaily = ({ target }: Pick<Habit, 'target'>) => target === 7

/**
 * Diário: dias seguidos. Cada semana tem dias de folga que não quebram nem somam, e hoje ainda não feito não quebra.
 * Semanal: semanas seguidas com a meta cumprida, e a semana atual incompleta não quebra.
 */
export function streak(rule: Rule, done: Set<string>, today: string, weekStartsOn: 0 | 1) {
  if (done.size === 0) return 0
  const first = [...done].reduce((a, b) => (a < b ? a : b))
  let count = 0
  if (!isDaily(rule)) {
    let week = weekOf(today, weekStartsOn)
    if (inWeek(done, week) < rule.target) week = plusDays(week, -7)
    while (inWeek(done, week) >= rule.target) {
      count++
      week = plusDays(week, -7)
    }
    return count
  }
  const rest = new Map<string, number>()
  for (let day = done.has(today) ? today : plusDays(today, -1); day >= first; day = plusDays(day, -1)) {
    if (done.has(day)) {
      count++
      continue
    }
    const week = weekOf(day, weekStartsOn)
    const used = rest.get(week) ?? 0
    if (used >= rule.restDays) break
    rest.set(week, used + 1)
  }
  return count
}

export function inWeek(done: Set<string>, week: string) {
  return Array.from({ length: 7 }, (_, i) => plusDays(week, i)).filter((day) => done.has(day)).length
}

/** A maior sequência que já houve. Só os fins de sequência precisam de conta. */
export function bestStreak(rule: Rule, done: Set<string>, weekStartsOn: 0 | 1) {
  const ends = isDaily(rule) ? [...done].filter((day) => !done.has(plusDays(day, 1))) : [...new Set([...done].map((day) => plusDays(weekOf(day, weekStartsOn), 6)))]
  return Math.max(0, ...ends.map((day) => streak(rule, done, day, weekStartsOn)))
}

export function streakText(rule: Rule, count: number) {
  const [one, many] = isDaily(rule) ? ['dia', 'dias'] : ['semana', 'semanas']
  return `${count} ${count === 1 ? one : many}`
}
