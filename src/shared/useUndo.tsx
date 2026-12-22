import { useCallback, useRef, useState } from 'react'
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

  const offerUndo = useCallback((next: Notice) => setNotice({ ...next, key: ++count.current }), [])
  /** Para o que já foi para a lixeira em outra tela. */
  const offerTrashed = useCallback((id: string, text: string) => offerUndo({ text, undo: () => restoreFromTrash(id), focus: true }), [offerUndo])

  async function trash(id: string, text: string) {
    if (await save(moveToTrash(id))) offerTrashed(id, text)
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
  return { undoBar, offerUndo, offerTrashed, trash }
}
