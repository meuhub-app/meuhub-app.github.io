import { useRef, useState } from 'react'
import { moveToTrash, restoreFromTrash } from './db/trash.ts'
import { UndoBar } from './UndoBar.tsx'
import type { Save } from './useSave.ts'

interface Notice {
  text: string
  undo: () => Promise<unknown>
  focus?: boolean
}

/** Barra "Desfazer" de uma tela. Coloque `undoBar` no fim dela. */
export function useUndo(save: Save) {
  const [notice, setNotice] = useState<Notice & { key: number }>()
  const count = useRef(0)

  function offerUndo(next: Notice) {
    setNotice({ ...next, key: ++count.current })
  }

  async function trash(id: string, text: string) {
    if (await save(moveToTrash(id))) offerUndo({ text, undo: () => restoreFromTrash(id), focus: true })
  }

  const undoBar = (
    <div role="status">
      {notice && (
        <UndoBar
          {...notice}
          key={notice.key}
          onUndo={async () => {
            if (await save(notice.undo())) setNotice(undefined)
          }}
          onTimeout={() => setNotice(undefined)}
        />
      )}
    </div>
  )
  return { undoBar, offerUndo, trash }
}
