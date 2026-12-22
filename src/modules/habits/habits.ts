import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../shared/db/db.ts'
import { eraseItem, listItems, putItem } from '../../shared/db/items.ts'
import { derivedId } from '../../shared/ids.ts'
import type { Records } from './progress.ts'

/** O id vem do hábito e do dia: marcar em dois aparelhos é a mesma marca. */
export async function markHabit(habitId: string, day: string, done: boolean) {
  const id = await derivedId(`habit ${habitId} ${day}`)
  if (done) await putItem(id, 'habitLog', { day }, habitId)
  else await eraseItem(id)
}

/** Os dias feitos de cada hábito. */
export function doneDays(logs: { parentId: string | null; day: string }[]) {
  const days = new Map<string, Set<string>>()
  for (const { parentId, day } of logs) days.set(parentId!, (days.get(parentId!) ?? new Set()).add(day))
  return days
}

export async function readRecords(): Promise<Records> {
  const [tasks, logs, sessions] = await Promise.all([db.tasks.filter(({ status }) => status === 'done').toArray(), listItems('habitLog'), listItems('session')])
  return {
    // Tarefa concluída e depois jogada fora continua valendo enquanto estiver na lixeira.
    tasks: tasks.map(({ completedAt }) => completedAt!),
    habits: logs.map(({ day, parentId }) => ({ day, habit: parentId })),
    sessions: sessions.map(({ day, minutes, type }) => ({ day, minutes, type })),
  }
}

export const useRecords = () => useLiveQuery(readRecords)
