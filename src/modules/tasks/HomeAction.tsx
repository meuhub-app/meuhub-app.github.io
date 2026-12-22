import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { listTasks } from './tasks.ts'

/** O botão que sugere uma tarefa. No celular, fica fixo em cima do menu, ao alcance do polegar. */
export default function HomeAction() {
  const tasks = useLiveQuery(listTasks)
  if (!tasks?.some((task) => task.status === 'todo')) return null
  return (
    <Link
      to="/tarefas/foco"
      className="button button-primary button-large shrink-0 max-md:fixed max-md:inset-x-5 max-md:bottom-26 max-md:z-1"
    >
      O que faço agora?
    </Link>
  )
}
