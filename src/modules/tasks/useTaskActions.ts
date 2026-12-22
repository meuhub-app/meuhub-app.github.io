import { useSave } from '../../shared/useSave.ts'
import { useUndo } from '../../shared/useUndo.tsx'
import { setTaskDone } from './tasks.ts'

/** Concluir e excluir, com "Desfazer", iguais em todas as telas que mostram tarefas. */
export function useTaskActions() {
  const [save, error] = useSave()
  const { undoBar, offerUndo, trash } = useUndo(save)

  function toggle(id: string, done: boolean) {
    return save(setTaskDone(id, done).then((change) => change && offerUndo(change)))
  }

  return { save, error, undoBar, toggle, trash: (id: string) => trash(id, 'Tarefa na lixeira') }
}
