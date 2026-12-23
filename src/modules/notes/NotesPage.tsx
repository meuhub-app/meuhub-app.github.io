import { ChevronLeft, ChevronRight, FolderPen, Plus, Star } from '../../shared/icons.tsx'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { formatDay, plusDays, useToday } from '../../shared/dates.ts'
import { Dialogs, type Forms } from '../../shared/Dialogs.tsx'
import { useItems } from '../../shared/db/items.ts'
import { excerpt } from '../../shared/markdown.ts'
import { Screen } from '../../shared/Screen.tsx'
import { plural } from '../../shared/text.ts'
import { Empty, IconButton, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useTab } from '../../shared/useTab.tsx'
import { useUndo } from '../../shared/useUndo.tsx'
import { clearBlankNotes, isBlank, onThisDay, type Note } from './notes.ts'
import { templates } from './templates.ts'

const forms: Forms = {
  folder: { create: 'Nova pasta', color: 'violet', fields: [{ name: 'name', label: 'Nome da pasta', type: 'text' }], start: () => ({ name: '' }) },
}
const PAGE = 40

export function Component() {
  const [tab, nav] = useTab({ notas: 'Notas', diario: 'Diário' })
  const notes = useItems('note')
  const { state, search } = useLocation()
  const navigate = useNavigate()
  const [save, error] = useSave()
  const { undoBar, offerTrashed } = useUndo(save)

  useEffect(() => {
    clearBlankNotes().catch(console.warn)
  }, [])
  useEffect(() => {
    if (!state?.trashed) return
    offerTrashed(state.trashed, 'Nota na lixeira')
    navigate({ search }, { replace: true, state: null })
  }, [state, search, navigate, offerTrashed])

  return (
    <Screen title="Notas" text={notes && plural(notes.filter((note) => !isBlank(note)).length, 'nota', 'notas')} cover={{ color: 'violet', art: 'notes' }}>
      {nav}
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      {notes && (tab === 'notas' ? <Notes notes={notes.filter((note) => !note.day && !isBlank(note))} /> : <Diary notes={notes.filter((note) => note.day)} />)}
      <Dialogs forms={forms} />
      {undoBar}
    </Screen>
  )
}

function Notes({ notes }: { notes: Note[] }) {
  const folders = useItems('folder') ?? []
  const { open, create } = useDialogs()
  const [params] = useSearchParams()
  const [amount, setAmount] = useState(PAGE)
  const folder = folders.find(({ id }) => id === params.get('pasta'))
  const shown = notes
    .filter((note) => !folder || note.parentId === folder.id)
    .toSorted((a, b) => Number(b.favorite) - Number(a.favorite) || (a.updatedAt < b.updatedAt ? 1 : -1))
  const inFolder = folder ? `pasta=${folder.id}` : ''

  return (
    <>
      <div className="tabs mt-1">
        <Link to="/notas" replace aria-current={!folder ? 'page' : undefined} className="tab">
          Todas
        </Link>
        {folders.map(({ id, name }) => (
          <Link key={id} to={`/notas?pasta=${id}`} replace aria-current={id === folder?.id ? 'page' : undefined} className="tab">
            {name}
          </Link>
        ))}
        <button type="button" onClick={() => create('folder')} className="tab">
          <Plus size={18} aria-hidden />
          Pasta
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link to={`/notas/nova?${inFolder}`} className="button button-primary">
          Nova nota
        </Link>
        {Object.entries(templates).map(([id, { name }]) => (
          <Link key={id} to={`/notas/nova?modelo=${id}&${inFolder}`} className="button px-4">
            {name}
          </Link>
        ))}
        {folder && <IconButton label={`Editar a pasta ${folder.name}`} icon={FolderPen} onClick={() => open(folder.id)} />}
      </div>
      {shown.length === 0 ? (
        <Empty title={folder ? 'Pasta vazia' : 'Nenhuma nota ainda'} text="Anote uma aula, uma ideia ou uma lista. Tudo é salvo enquanto você escreve." />
      ) : (
        <ul className="mt-5 grid gap-3 md:grid-cols-2">
          {shown.slice(0, amount).map((note) => (
            <NoteCard key={note.id} note={note} folder={folders.find(({ id }) => id === note.parentId)?.name} />
          ))}
        </ul>
      )}
      {shown.length > amount && (
        <button type="button" onClick={() => setAmount(amount + PAGE)} className="button mt-4">
          Mostrar mais
        </button>
      )}
    </>
  )
}

function NoteCard({ note, folder }: { note: Note; folder?: string }) {
  const today = useToday()
  return (
    <li className="grid">
      <Link to={`/notas/${note.id}`} className="card flex min-h-32 flex-col gap-1.5">
        <span className="flex items-start gap-2 text-lg leading-snug font-bold tracking-[-0.02em]">
          <span className="min-w-0 flex-1 wrap-anywhere">{note.title || 'Sem título'}</span>
          {note.favorite && <Star size={18} fill="currentColor" role="img" aria-label="Favorita" className="mt-1 shrink-0" />}
        </span>
        <span className="line-clamp-3 text-muted wrap-anywhere">{excerpt(note.content)}</span>
        <span className="mt-auto flex flex-wrap gap-x-3 pt-1 text-sm text-muted">
          <span>{formatDay(note.updatedAt.slice(0, 10), today)}</span>
          {folder && <span>{folder}</span>}
          {note.tags.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </span>
      </Link>
    </li>
  )
}

const long = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

function Diary({ notes }: { notes: Note[] }) {
  const today = useToday()
  const [params, setParams] = useSearchParams()
  const day = params.get('dia') || today
  const page = notes.find((note) => note.day === day && !isBlank(note))
  const others = onThisDay(notes, day)
  const last = notes.filter((note) => !isBlank(note) && note.day !== day).toSorted((a, b) => (a.day! < b.day! ? 1 : -1))
  const go = (next: string) => next && setParams({ aba: 'diario', dia: next }, { replace: true })
  const row = (note: Note, title: string) => <Row key={note.id} to={`/notas/${note.id}`} title={title} meta={<span className="line-clamp-2">{excerpt(note.content || note.title)}</span>} />

  return (
    <>
      <div className="card mt-4">
        <div className="flex items-center gap-1">
          <IconButton label="Dia anterior" icon={ChevronLeft} onClick={() => go(plusDays(day, -1))} />
          <input type="date" aria-label="Dia do diário" max="9999-12-31" value={day} onChange={(event) => go(event.target.value)} className="field w-auto flex-1 md:flex-none" />
          <IconButton label="Próximo dia" icon={ChevronRight} onClick={() => go(plusDays(day, 1))} />
        </div>
        <h2 className="heading mt-4 first-letter:uppercase">{long.format(new Date(`${day}T12:00`))}</h2>
        <p className="mt-1 line-clamp-6 whitespace-pre-line text-muted wrap-anywhere">{page ? excerpt(page.content || page.title, 400) : 'Nada escrito neste dia.'}</p>
        <Link to={`/notas/nova?dia=${day}`} className="button button-primary mt-4">
          {page ? 'Abrir' : 'Escrever'}
        </Link>
      </div>
      {others.length > 0 && (
        <Section title="Neste dia, em outros anos">
          <Rows label="Neste dia">{others.map((note) => row(note, note.day!.slice(0, 4)))}</Rows>
        </Section>
      )}
      {last.length > 0 && (
        <Section title="Últimas páginas">
          <Rows label="Últimas páginas">{last.slice(0, PAGE).map((note) => row(note, formatDay(note.day!, today)))}</Rows>
        </Section>
      )}
    </>
  )
}
