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

  /** Para telas em que a tarefa some ao ser concluída: sempre oferece "Desfazer". */
  function complete(id: string) {
    return save(
      setTaskDone(id, true).then((change) =>
        offerUndo(change ?? { text: 'Tarefa concluída', undo: () => setTaskDone(id, false) }),
      ),
    )
  }

  return { save, error, undoBar, offerUndo, toggle, complete, trash: (id: string) => trash(id, 'Tarefa na lixeira') }
}
