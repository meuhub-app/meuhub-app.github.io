import { nextMonday as followingMonday, parseISO } from 'date-fns'
import type { Task } from '../../shared/db/db.ts'
import { dayOf, formatDay, plusDays } from '../../shared/dates.ts'

export const views = {
  todas: { name: 'Todas', empty: 'Nenhuma tarefa ainda' },
  hoje: { name: 'Hoje', empty: 'Nada para hoje' },
  proximos: { name: 'Próximos', empty: 'Nada marcado para depois de hoje' },
  atrasadas: { name: 'Atrasadas', empty: 'Nada atrasado' },
  concluidas: { name: 'Concluídas', empty: 'Nenhuma tarefa concluída ainda' },
}
export type ViewId = keyof typeof views

const inView: Record<ViewId, (task: Task, today: string) => boolean> = {
  todas: () => true,
  hoje: ({ dueDate }, today) => dueDate === today,
  proximos: ({ dueDate }, today) => dueDate !== null && dueDate > today,
  atrasadas: ({ dueDate }, today) => dueDate !== null && dueDate < today,
  concluidas: ({ status }) => status === 'done',
}

export function filterTasks(tasks: Task[], view: ViewId, today: string) {
  const found = tasks.filter((task) => inView[view](task, today))
  if (view === 'concluidas') return found.toSorted((a, b) => compare(b.completedAt!, a.completedAt!))
  // A concluída hoje continua à vista até o fim do dia, para dar para desmarcar.
  const visible = found.filter((task) => task.status === 'todo' || dayOf(task.completedAt!) === today)
  return view === 'todas' ? visible : visible.toSorted(byUrgency)
}

/** A linha do dia: sem hora primeiro, depois pela hora. O primeiro grupo é até agora; o segundo, o que ainda vem. */
export function splitDay(tasks: Task[], today: string, now: string) {
  // A prioridade do dia pode ter prazo em outro dia: a hora dela não vale para hoje.
  const time = ({ dueDate, dueTime }: Task) => (dueDate === today && dueTime) || ''
  const inOrder = tasks.toSorted((a, b) => compare(time(a), time(b)) || byUrgency(a, b))
  const next = inOrder.findIndex((task) => time(task) > now)
  const cut = next < 0 ? inOrder.length : next
  return [inOrder.slice(0, cut), inOrder.slice(cut)]
}

/** O prazo por extenso, sem repetir o que já está escrito ao lado da tarefa (`when`). */
export function dueText({ dueDate, dueTime, status }: Task, today: string, when?: string) {
  if (!dueDate) return ''
  if (when || (when === '' && dueDate === today)) return dueTime && dueTime !== when ? `às ${dueTime}` : ''
  const late = status === 'todo' && dueDate < today ? 'Atrasada: ' : ''
  return `${late}${formatDay(dueDate, today)}${dueTime ? `, ${dueTime}` : ''}`
}

export function nextDays(tasks: Task[], today: string, days: number) {
  const last = plusDays(today, days)
  return filterTasks(tasks, 'proximos', today).filter((task) => task.dueDate! <= last)
}

export function doneSince(tasks: Task[], from: string, today: string) {
  return filterTasks(tasks, 'concluidas', today).filter((task) => dayOf(task.completedAt!) >= from)
}

export function nextMonday(today: string) {
  return dayOf(followingMonday(parseISO(today)))
}

export function countOpen(tasks: Task[], view: ViewId, today: string) {
  return tasks.filter((task) => task.status === 'todo' && inView[view](task, today)).length
}

const priorityOrder = { high: 1, medium: 2, low: 3 }

/** Abertas antes das concluídas; depois por data, hora e prioridade. */
export function byUrgency(a: Task, b: Task) {
  return (
    compare(b.status, a.status) ||
    compare(a.dueDate ?? '9999', b.dueDate ?? '9999') ||
    compare(a.dueTime ?? '99', b.dueTime ?? '99') ||
    byPriority(a, b)
  )
}

export function byPriority(a: Task, b: Task) {
  return (a.priority ? priorityOrder[a.priority] : 4) - (b.priority ? priorityOrder[b.priority] : 4)
}

function compare(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0
}
