import type { Task } from '../../shared/db/db.ts'

const colors = ['bg-blue', 'bg-violet', 'bg-pink', 'bg-amber', 'bg-cyan']

/** Sempre a mesma cor para o mesmo id. */
export function colorOf(id: string) {
  let sum = 0
  for (const letter of id) sum += letter.charCodeAt(0)
  return colors[sum % colors.length]
}

/** Tarefas da mesma lista têm a mesma cor, e as cópias de uma repetição também. */
export function taskColor({ id, listId, seriesId }: Pick<Task, 'id' | 'listId' | 'seriesId'>) {
  return colorOf(listId ?? seriesId ?? id)
}
