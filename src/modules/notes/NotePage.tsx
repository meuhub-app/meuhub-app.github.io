import { ArrowLeft, Trash2 } from '../../shared/icons.tsx'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { Attachments } from '../../shared/Attachments.tsx'
import { formatDay, useToday } from '../../shared/dates.ts'
import { updateItem, useItem, useItems } from '../../shared/db/items.ts'
import { moveToTrash } from '../../shared/db/trash.ts'
import { Favorite } from '../../shared/Favorite.tsx'
import { Markdown } from '../../shared/Markdown.tsx'
import { toggleCheck } from '../../shared/markdown.ts'
import { Empty, IconButton, Pills, Row, Rows, Section } from '../../shared/ui.tsx'
import { useSave } from '../../shared/useSave.ts'
import { useUndo } from '../../shared/useUndo.tsx'
import { backlinks, findNote, renameLinks, replaceLinks, type Note } from './notes.ts'
import { Writer } from './Writer.tsx'

export function Component() {
  const { id } = useParams()
  const note = useItem('note', id)
  if (note === undefined) return null
  if (note === null) {
    return (
      <div className="screen pt-10">
        <Empty title="Esta nota não está aqui" text="Ela pode estar na lixeira.">
          <Link to="/lixeira" className="button">
            Abrir a lixeira
          </Link>
          <Link to="/notas" className="button button-primary">
            Ver as notas
          </Link>
        </Empty>
      </div>
    )
  }
  return <Editor key={note.id} note={note} />
}

function Editor({ note }: { note: Note }) {
  const notes = useItems('note') ?? []
  const folders = useItems('folder') ?? []
  const today = useToday()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [title, setTitle] = useState(note.title)
  const [content, setContent] = useState(note.content)
  const [tags, setTags] = useState(note.tags.join(' '))
  const [mode, setMode] = useState<'escrever' | 'ver'>(note.content.trim() && !state?.writing ? 'ver' : 'escrever')
  const [save, error] = useSave()
  const { undoBar, trash } = useUndo(save)
  const titles = useRef({ linked: note.title, now: note.title })
  const change = (changes: Parameters<typeof updateItem<'note'>>[1]) => save(updateItem<'note'>(note.id, changes))
  const back = note.day ? `/notas?aba=diario&dia=${note.day}` : note.parentId ? `/notas?pasta=${note.parentId}` : '/notas'

  function write(text: string) {
    setContent(text)
    change({ content: text })
  }

  /** Só depois de terminar o título: no meio da digitação ele passaria por nomes de outras notas. */
  const updateLinks = useCallback(() => {
    const { linked, now } = titles.current
    if (!now.trim() || linked === now) return
    titles.current.linked = now
    setContent((text) => replaceLinks(text, linked, now))
    save(renameLinks(linked, now))
  }, [save])
  const leave = useRef(updateLinks)
  useEffect(() => {
    leave.current = updateLinks
  })
  useEffect(() => () => leave.current(), [])

  const pointing = backlinks(notes, note.title).filter(({ id }) => id !== note.id)

  return (
    <div className="screen pt-4 pb-36 md:pt-7 md:pb-16">
      <h1 className="sr-only">{note.title || (note.day ? `Diário, ${formatDay(note.day, today)}` : 'Nota sem título')}</h1>
      <div className="flex items-center justify-between">
        <Link to={back} className="button button-quiet -ml-3">
          <ArrowLeft size={20} aria-hidden />
          {note.day ? 'Diário' : 'Notas'}
        </Link>
        <span className="flex">
          <Favorite on={note.favorite} onChange={(favorite) => change({ favorite })} />
          <IconButton
            label="Excluir a nota"
            icon={Trash2}
            onClick={async () => {
              if (await save(moveToTrash(note.id))) navigate(back, { replace: true, state: { trashed: note.id } })
            }}
          />
        </span>
      </div>
      <p role="alert" className="font-semibold text-danger not-empty:my-3">
        {error}
      </p>
      <div className="card mt-2 overflow-hidden p-0! md:p-0!">
        <div className="on-bright grid gap-3 bg-violet p-4 md:p-6">
          <input
            aria-label="Título"
            placeholder={note.day ? formatDay(note.day, today) : 'Título'}
            autoComplete="off"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              titles.current.now = event.target.value
              change({ title: event.target.value })
            }}
            onBlur={updateLinks}
            className="field field-title"
          />
          <div className="grid grid-cols-2 gap-3">
            {!note.day && (
              <select aria-label="Pasta" value={folders.some(({ id }) => id === note.parentId) ? note.parentId! : ''} onChange={(event) => change({ parentId: event.target.value || null })} className="field">
                <option value="">Sem pasta</option>
                {folders.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            )}
            <input
              aria-label="Etiquetas, separadas por espaço"
              placeholder="Etiquetas"
              autoComplete="off"
              autoCapitalize="none"
              value={tags}
              onChange={(event) => {
                setTags(event.target.value)
                change({ tags: event.target.value.split(/[\s,#]+/).filter(Boolean) })
              }}
              className="field"
            />
          </div>
        </div>
        <div className="p-4 md:p-6">
          <Pills label="Modo" options={{ escrever: 'Escrever', ver: 'Ver' }} value={mode} onChange={setMode} />
          <div className="mt-4">
            {mode === 'escrever' ? (
              <Writer content={content} titles={notes.filter(({ id }) => id !== note.id).map((other) => other.title)} onChange={write} />
            ) : content.trim() ? (
              <Markdown
                text={content}
                onCheck={(line) => write(toggleCheck(content, line))}
                note={(name) => {
                  const target = findNote(notes, name)
                  return target ? (
                    <Link to={`/notas/${target.id}`} className="font-semibold text-accent underline">
                      {name}
                    </Link>
                  ) : (
                    <Link to="/notas/nova" state={{ initial: { title: name } }} className="text-muted underline decoration-dotted" title="Criar esta nota">
                      {name}
                    </Link>
                  )
                }}
              />
            ) : (
              <p className="text-muted">Nada escrito ainda.</p>
            )}
          </div>
        </div>
      </div>
      <Attachments parentId={note.id} onTrash={(id) => trash(id, 'Anexo na lixeira')} />
      {pointing.length > 0 && (
        <Section title="Notas que apontam para esta">
          <Rows label="Notas que apontam para esta">
            {pointing.map(({ id, title: name }) => (
              <Row key={id} to={`/notas/${id}`} title={name || 'Sem título'} />
            ))}
          </Rows>
        </Section>
      )}
      {undoBar}
    </div>
  )
}
