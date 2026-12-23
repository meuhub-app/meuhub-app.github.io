import { BookOpen, Dices, Film, Gamepad2, Plus, Sparkles, Star, Tv, type Icon as IconType } from '../../shared/icons.tsx'
import { useState } from 'react'
import { Dialogs, type Forms } from '../../shared/Dialogs.tsx'
import { updateItem, useItems } from '../../shared/db/items.ts'
import { formatNumber } from '../../shared/money.ts'
import { Screen } from '../../shared/Screen.tsx'
import { plural } from '../../shared/text.ts'
import { Empty, Pills, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useUndo } from '../../shared/useUndo.tsx'
import { advance, candidates, genresOf, pick, progressText, statuses, types, units, type Filters, type Media } from './leisure.ts'

const icons: Record<Media['type'], IconType> = { movie: Film, series: Tv, anime: Sparkles, book: BookOpen, game: Gamepad2 }
const filters = { all: 'Tudo', movie: 'Filmes', series: 'Séries', anime: 'Animes', book: 'Livros', game: 'Jogos' }

export function Component() {
  const all = useItems('media')
  const [type, setType] = useState<keyof typeof filters>('all')
  const { open, create } = useDialogs()
  const [save, error] = useSave()
  const { undoBar, offerUndo } = useUndo(save)
  if (!all) return null
  const list = type === 'all' ? all : all.filter((item) => item.type === type)
  const hasProgress = (values: { type: Media['type'] }) => units[values.type] !== null

  const forms: Forms = {
    media: {
      create: 'Filme, série, livro ou jogo',
      color: 'violet',
      fields: [
        { name: 'title', label: 'Título', type: 'text' },
        { name: 'type', label: 'Tipo', type: 'choice', options: types, half: true },
        { name: 'status', label: 'Situação', type: 'choice', options: statuses, half: true },
        { name: 'progress', label: 'Onde parei', type: 'number', whole: true, half: true, hint: 'Episódio, página ou horas de jogo.', when: (values) => hasProgress(values as Media) },
        { name: 'total', label: 'De quantos', type: 'number', whole: true, min: 1, optional: true, half: true, when: (values) => hasProgress(values as Media) },
        { name: 'score', label: 'Minha nota, de 0 a 10', type: 'number', max: 10, optional: true },
        { name: 'genre', label: 'Gênero', type: 'text', optional: true, suggest: genresOf(all), hint: 'Se for mais de um, separe com vírgula.' },
        { name: 'comment', label: 'Comentário', type: 'long', optional: true },
      ],
      start: () => ({ title: '', type: type === 'all' ? 'movie' : type, status: 'want', progress: 0, total: null, score: null, genre: '', comment: '' }),
    },
  }

  async function next({ id, progress, total, status }: Media) {
    const changes = advance({ progress, total })
    if (await save(updateItem<'media'>(id, changes))) offerUndo({ text: changes.status === 'done' ? 'Terminou. Foi para Concluído.' : `Agora em ${changes.progress}`, undo: () => updateItem<'media'>(id, { progress, status }) })
  }

  return (
    <Screen title="Lazer" text={all.length === 0 ? 'O que ver, ler e jogar' : `${plural(all.filter(({ status }) => status === 'doing').length, 'coisa em andamento', 'coisas em andamento')}`} cover={{ color: 'violet', art: 'leisure' }}>
      {all.length === 0 ? (
        <Empty title="Monte sua lista" text="Anote o que quer ver, ler ou jogar, onde parou e a nota que deu. Depois, o app sorteia o que assistir hoje.">
          <button type="button" onClick={() => create('media')} className="button button-primary">
            Adicionar o primeiro
          </button>
        </Empty>
      ) : (
        <>
          <Tonight list={all} onOpen={open} />
          <div className="mt-8">
            <Pills label="Tipo" options={filters} value={type} onChange={setType} />
          </div>
          <p role="alert" className="font-semibold text-danger not-empty:mt-4">
            {error}
          </p>
          {list.length === 0 && (
            <Section title={filters[type]} onAdd={() => create('media')}>
              <p className="card text-muted">Nada deste tipo ainda.</p>
            </Section>
          )}
          {(Object.keys(statuses) as Media['status'][]).map((status) => {
            const group = list.filter((item) => item.status === status).toSorted((a, b) => (status === 'done' ? (b.score ?? -1) - (a.score ?? -1) : a.updatedAt < b.updatedAt ? 1 : -1))
            return (
              group.length > 0 && (
                <Section key={status} title={statuses[status]} onAdd={() => create('media', { ...forms.media!.start(), status })}>
                  <Rows label={statuses[status]}>
                    {group.map((item) => (
                      <Row
                        key={item.id}
                        title={item.title}
                        icon={icons[item.type]}
                        color="violet"
                        meta={
                          <>
                            <span>{types[item.type]}</span>
                            {progressText(item) && <span>{progressText(item)}</span>}
                            {item.genre && <span>{item.genre}</span>}
                          </>
                        }
                        end={
                          item.status === 'doing' && (item.type === 'series' || item.type === 'anime') ? (
                            <button type="button" onClick={() => next(item)} aria-label={`Vi mais um episódio: ${item.title}`} className="button shrink-0 px-3.5">
                              <Plus size={18} aria-hidden />1 ep.
                            </button>
                          ) : (
                            item.score !== null && (
                              <span className="flex shrink-0 items-center gap-1 font-bold">
                                <Star size={16} aria-hidden />
                                <span className="sr-only">Nota </span>
                                {formatNumber(item.score, 1)}
                              </span>
                            )
                          )
                        }
                        onOpen={() => open(item.id)}
                      />
                    ))}
                  </Rows>
                </Section>
              )
            )
          })}
        </>
      )}
      <Dialogs forms={forms} />
      {undoBar}
    </Screen>
  )
}

/** "O que assistir hoje?": sorteia da lista da pessoa, com filtros. */
function Tonight({ list, onOpen }: { list: Media[]; onOpen: (id: string) => void }) {
  const [filter, setFilter] = useState<Filters>({ type: 'watch', genre: '', fresh: false })
  const [chosen, setChosen] = useState<string>()
  const options = candidates(list, filter)
  const found = options.find(({ id }) => id === chosen)
  const change = (changes: Partial<Filters>) => {
    setFilter({ ...filter, ...changes })
    setChosen(undefined)
  }
  return (
    <section aria-label="O que assistir hoje?" className="on-bright mt-4 grid gap-4 rounded-[1.75rem] bg-amber p-5 md:p-7">
      <h2 className="heading">O que assistir hoje?</h2>
      <div className="grid grid-cols-2 gap-3 md:max-w-xl">
        <label className="grid gap-1.5 font-semibold">
          Tipo
          <select value={filter.type} onChange={({ target }) => change({ type: target.value as Filters['type'] })} className="field">
            <option value="watch">Assistir</option>
            {Object.entries(types).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 font-semibold">
          Gênero
          <select value={filter.genre} onChange={({ target }) => change({ genre: target.value })} className="field">
            <option value="">Qualquer</option>
            {genresOf(list).map((genre) => (
              <option key={genre}>{genre}</option>
            ))}
          </select>
        </label>
        <label className="col-span-2 flex min-h-11 items-center gap-3 font-semibold">
          <input type="checkbox" className="check" checked={filter.fresh} onChange={({ target }) => change({ fresh: target.checked })} />
          Só o que ainda não comecei
        </label>
      </div>
      <p aria-live="polite" className="empty:hidden">
        {options.length === 0 ? (
          'Nada na sua lista combina com estes filtros.'
        ) : found ? (
          <button type="button" onClick={() => onOpen(found.id)} className="min-h-11 rounded-xl text-left text-2xl leading-tight font-extrabold tracking-[-0.03em] underline underline-offset-4 wrap-anywhere">
            {found.title}
          </button>
        ) : null}
      </p>
      <button type="button" disabled={options.length === 0} onClick={() => setChosen(pick(options, chosen)?.id)} className="button button-primary justify-self-start">
        <Dices size={20} aria-hidden />
        {found ? 'Sortear outro' : 'Sortear'}
      </button>
    </section>
  )
}
