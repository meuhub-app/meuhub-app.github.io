import { useLiveQuery } from 'dexie-react-hooks'
import { Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { List } from '../../shared/db/db.ts'
import { Screen } from '../../shared/Screen.tsx'
import { useSave, type Save } from '../../shared/useSave.ts'
import { useUndo } from '../../shared/useUndo.tsx'
import { createList, listLists, renameList } from './lists.ts'

export function Component() {
  const lists = useLiveQuery(listLists)
  const [save, error] = useSave()
  const { undoBar, trash } = useUndo(save)
  const [name, setName] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (name.trim() && (await save(createList(name)))) setName('')
  }

  return (
    <Screen
      back={{ to: '/tarefas', label: 'Tarefas' }}
      title="Listas"
      text="Cada tarefa pode ficar em uma lista. Excluir uma lista não exclui as tarefas dela."
    >
      <p role="alert" className="font-semibold text-danger not-empty:mb-4">
        {error}
      </p>
      <form onSubmit={submit} className="max-w-xl">
        <label htmlFor="new-list" className="font-semibold">
          Nova lista
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="new-list"
            autoComplete="off"
            enterKeyHint="done"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="field"
          />
          <button type="submit" disabled={!name.trim()} className="button button-primary shrink-0">
            Criar
          </button>
        </div>
      </form>
      {lists && lists.length > 0 && (
        <ul aria-label="Suas listas" className="mt-6 grid max-w-xl gap-2">
          {lists.map((list) => (
            <li key={list.id} className="flex gap-1">
              <ListName list={list} save={save} />
              <button
                type="button"
                onClick={() => trash(list.id, 'Lista na lixeira')}
                aria-label={`Excluir lista: ${list.name}`}
                title="Excluir"
                className="grid size-11 shrink-0 place-items-center text-muted hover:text-ink"
              >
                <Trash2 size={20} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {undoBar}
    </Screen>
  )
}

/** Salva ao sair do campo: a cada letra, a ordem alfabética faria a linha pular. */
function ListName({ list, save }: { list: List; save: Save }) {
  const [name, setName] = useState(list.name)

  function finish() {
    if (!name.trim()) setName(list.name)
    else if (name.trim() !== list.name) save(renameList(list.id, name))
  }

  return (
    <input
      value={name}
      onChange={(event) => setName(event.target.value)}
      onBlur={finish}
      onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
      aria-label={`Nome da lista ${list.name}`}
      autoComplete="off"
      enterKeyHint="done"
      className="field"
    />
  )
}
