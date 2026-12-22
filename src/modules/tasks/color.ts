import { backgrounds, colorOf as nameOf } from '../../shared/colors.ts'
import type { Task } from '../../shared/db/db.ts'

export function colorOf(id: string) {
  return backgrounds[nameOf(id)]
}

/** Tarefas da mesma lista têm a mesma cor, e as cópias de uma repetição também. */
export function taskColor({ id, listId, seriesId }: Pick<Task, 'id' | 'listId' | 'seriesId'>) {
  return colorOf(listId ?? seriesId ?? id)
}
