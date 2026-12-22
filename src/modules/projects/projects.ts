import type { Task } from '../../shared/db/db.ts'
import type { Item } from '../../shared/db/items.ts'
import { setTaskDone, updateTask } from '../tasks/public.ts'

export type Project = Item<'project'>
type Column = Project['columns'][number]
export const statuses = { active: 'Em andamento', paused: 'Pausado', done: 'Terminado' }

const named = (names: string[]) => names.map((name) => ({ id: crypto.randomUUID(), name }))
export const usualColumns = () => named(['A fazer', 'Fazendo', 'Testando', 'Feito'])
/** As etapas do modelo "jogo no Roblox". */
export const robloxSteps = () => ['Definir a mecânica principal', 'Montar o mapa', 'Criar os itens e a loja', 'Testar com amigos', 'Publicar'].map((title) => ({ id: crypto.randomUUID(), title, done: false }))

/**
 * A coluna em que a tarefa aparece. A última é a das concluídas: concluir em Tarefas ou arrastar até lá dá no mesmo.
 * Coluna que não existe mais vale como a primeira.
 */
export function columnOf({ status, column }: Pick<Task, 'status' | 'column'>, columns: Column[]) {
  if (status === 'done') return columns.at(-1)!.id
  return (columns.slice(0, -1).find(({ id }) => id === column) ?? columns[0]).id
}

/** Muda a tarefa de coluna e devolve como desfazer. */
export async function moveTask(task: Task, columnId: string, columns: Column[]) {
  const name = columns.find(({ id }) => id === columnId)!.name
  if (columnId === columns.at(-1)!.id) return (await setTaskDone(task.id, true)) ?? { text: `Foi para ${name}`, undo: () => setTaskDone(task.id, false) }
  const wasDone = task.status === 'done'
  if (wasDone) await setTaskDone(task.id, false)
  await updateTask(task.id, { column: columnId })
  return {
    text: `Foi para ${name}`,
    undo: async () => {
      await updateTask(task.id, { column: task.column })
      if (wasDone) await setTaskDone(task.id, true)
    },
  }
}

export const severities = { high: 'Alta', medium: 'Média', low: 'Baixa' }
export const bugStatuses = { open: 'Aberto', testing: 'Testando', fixed: 'Corrigido' }
export const itemTypes = { mechanic: 'Mecânica', item: 'Item', map: 'Mapa' }
