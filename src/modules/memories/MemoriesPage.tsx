import { LockKeyhole, Map as MapIcon, MapPin, Trash2 } from '../../shared/icons.tsx'
import { parseISO } from 'date-fns'
import { DialogAttachments } from '../../shared/Attachments.tsx'
import { useFileUrl } from '../../shared/attachments.ts'
import { dayOf, formatDay, useToday } from '../../shared/dates.ts'
import { Dialogs, type Forms } from '../../shared/Dialogs.tsx'
import { useItems, type Item } from '../../shared/db/items.ts'
import { Screen } from '../../shared/Screen.tsx'
import { plain, plural } from '../../shared/text.ts'
import { Empty, IconButton, Row, Rows, Section, Stat, Stats } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useTab } from '../../shared/useTab.tsx'
import { useUndo } from '../../shared/useUndo.tsx'
import { byYear, isSealed, mapLink } from './memories.ts'

const tabs = { linha: 'Linha do tempo', capsulas: 'Cápsulas', lugares: 'Lugares' }
const dayAndMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' })
const fullDay = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

export function Component() {
  const [tab, nav] = useTab(tabs)
  const today = useToday()
  const places = useItems('place')
  if (!places) return null
  const countries = [...new Set(['Brasil', ...places.map(({ country }) => country)].filter(Boolean))]

  const forms: Forms = {
    memory: {
      create: 'Nova lembrança',
      color: 'violet',
      fields: [
        { name: 'title', label: 'O que aconteceu', type: 'text' },
        { name: 'day', label: 'Dia', type: 'date' },
        { name: 'text', label: 'Como foi', type: 'long', optional: true },
      ],
      start: () => ({ title: '', day: today, text: '' }),
      extra: ({ id }) => <DialogAttachments parentId={id} />,
    },
    place: {
      create: 'Lugar que visitei',
      color: 'cyan',
      fields: [
        { name: 'name', label: 'Lugar', type: 'text' },
        { name: 'country', label: 'País', type: 'text', optional: true, suggest: countries, half: true },
        { name: 'day', label: 'Quando fui', type: 'date', optional: true, half: true },
        { name: 'notes', label: 'Anotações', type: 'long', optional: true },
      ],
      start: () => ({ name: '', country: '', day: null, notes: '' }),
    },
  }
  // Cápsula não se edita: ela só é fechada, aberta no dia, ou excluída.
  const sealing: Forms = {
    capsule: {
      create: 'Nova cápsula do tempo',
      color: 'amber',
      fields: [
        { name: 'title', label: 'Para quem', type: 'text', hint: 'Exemplo: para mim, no fim da escola.' },
        { name: 'text', label: 'O que quero dizer', type: 'long', hint: 'Depois de salvar, só dá para ler no dia escolhido.' },
        { name: 'openDay', label: 'Abrir em', type: 'date' },
      ],
      start: () => ({ title: '', text: '', openDay: null as never }),
      problem: ({ openDay }) => Boolean(openDay) && openDay <= dayOf() && 'Escolha um dia no futuro.',
    },
  }

  return (
    <Screen title="Lembranças" text="Para não esquecer" cover={{ color: 'violet', art: 'memories' }}>
      {nav}
      {tab === 'linha' && <Timeline />}
      {tab === 'capsulas' && <Capsules today={today} />}
      {tab === 'lugares' && <Places places={places} today={today} />}
      <Dialogs forms={tab === 'capsulas' ? sealing : forms} />
    </Screen>
  )
}

function Timeline() {
  const memories = useItems('memory')
  const files = useItems('file')
  const { open, create } = useDialogs()
  if (!memories || !files) return null
  if (memories.length === 0) {
    return (
      <Empty title="Sua linha do tempo" text="Guarde os dias que importam, com texto e fotos. As fotos ficam só no seu aparelho e entram no backup.">
        <button type="button" onClick={() => create('memory')} className="button button-primary">
          Guardar uma lembrança
        </button>
      </Empty>
    )
  }
  return byYear(memories).map(([year, list], i) => (
    <Section key={year} title={year} onAdd={i === 0 ? () => create('memory') : undefined}>
      <ol className="ml-2 grid gap-3 border-l-3 border-line pl-5">
        {list.map((memory) => {
          const photo = files.find(({ parentId, type }) => parentId === memory.id && type.startsWith('image/'))
          return (
          <li key={memory.id} className="relative">
            <span aria-hidden className="absolute top-6 -left-[1.8rem] size-3.5 rounded-full border-3 border-page bg-violet" />
            <button type="button" onClick={() => open(memory.id)} className="card grid w-full gap-1 text-left">
              <span className="text-sm text-muted">{dayAndMonth.format(parseISO(memory.day))}</span>
              <span className="text-lg leading-tight font-bold wrap-anywhere">{memory.title}</span>
              {memory.text && <span className="line-clamp-3 whitespace-pre-line wrap-anywhere">{memory.text}</span>}
              {photo && <Photo file={photo} />}
            </button>
          </li>
          )
        })}
      </ol>
    </Section>
  ))
}

function Photo({ file }: { file: Item<'file'> }) {
  const url = useFileUrl(file.id, file.type)
  return url && <img src={url} alt={file.name} className="mt-2 max-h-64 w-full rounded-2xl object-cover" />
}

function Capsules({ today }: { today: string }) {
  const capsules = useItems('capsule')
  const { create } = useDialogs()
  const [save, error] = useSave()
  const { undoBar, trash } = useUndo(save)
  if (!capsules) return null
  return (
    <>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      {capsules.length === 0 ? (
        <Empty title="Escreva para o futuro" text="Uma mensagem que o app só mostra no dia que você escolher. Ela não é um cofre: quem abrir o arquivo do backup consegue ler.">
          <button type="button" onClick={() => create('capsule')} className="button button-primary">
            Fechar uma cápsula
          </button>
        </Empty>
      ) : (
        <Section title="Cápsulas" onAdd={() => create('capsule')}>
          <ul className="grid items-start gap-3 lg:grid-cols-2">
            {capsules
              .toSorted((a, b) => (a.openDay < b.openDay ? -1 : 1))
              .map((capsule) => {
                const sealed = isSealed(capsule, today)
                return (
                  <li key={capsule.id} className={`card grid gap-2 ${sealed ? '' : 'on-bright bg-amber!'}`}>
                    <div className="flex items-center gap-2">
                      {sealed && <LockKeyhole size={20} aria-hidden className="shrink-0 text-muted" />}
                      <h3 className="min-w-0 flex-1 text-lg leading-tight font-bold wrap-anywhere">{capsule.title}</h3>
                      <IconButton label={`Excluir: ${capsule.title}`} icon={Trash2} onClick={() => trash(capsule.id, 'Cápsula na lixeira')} />
                    </div>
                    <p className={sealed ? 'text-muted' : 'text-sm font-medium'}>
                      Fechada em {fullDay.format(parseISO(capsule.createdAt))}. {sealed ? `Abre em ${fullDay.format(parseISO(capsule.openDay))}.` : ''}
                    </p>
                    {!sealed && (
                      <details>
                        <summary className="flex min-h-11 cursor-pointer items-center font-semibold underline underline-offset-4">Abrir a cápsula</summary>
                        <p className="whitespace-pre-line wrap-anywhere">{capsule.text}</p>
                      </details>
                    )}
                  </li>
                )
              })}
          </ul>
        </Section>
      )}
      {undoBar}
    </>
  )
}

function Places({ places, today }: { places: Item<'place'>[]; today: string }) {
  const { open, create } = useDialogs()
  if (places.length === 0) {
    return (
      <Empty title="Por onde você já passou" text="Cidades, praias, parques, estádios. Anote o lugar e quando foi.">
        <button type="button" onClick={() => create('place')} className="button button-primary">
          Adicionar lugar
        </button>
      </Empty>
    )
  }
  const countries = [...new Map(places.filter(({ country }) => country.trim()).map(({ country }) => [plain(country.trim()), country.trim()])).values()]
  return (
    <>
      <Stats>
        <Stat label="Lugares" value={places.length} />
        <Stat label="Países" value={countries.length} note={countries.length > 1 ? plural(countries.length, 'país', 'países') : countries[0]} />
      </Stats>
      <Section title="Lugares" onAdd={() => create('place')}>
        <Rows label="Lugares">
          {places
            .toSorted((a, b) => ((a.day ?? '') < (b.day ?? '') ? 1 : -1))
            .map((place) => (
              <Row
                key={place.id}
                title={place.name}
                icon={MapPin}
                color="cyan"
                meta={
                  <>
                    {place.country && <span>{place.country}</span>}
                    {place.day && <span>{formatDay(place.day, today)}</span>}
                  </>
                }
                end={
                  <a href={mapLink(place)} target="_blank" rel="noopener noreferrer" aria-label={`Ver no mapa: ${place.name}`} title="Ver no mapa" className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-raised hover:text-ink">
                    <MapIcon size={20} aria-hidden />
                  </a>
                }
                onOpen={() => open(place.id)}
              />
            ))}
        </Rows>
        <p className="mt-3 text-sm text-muted">O botão do mapa abre o site OpenStreetMap com o nome do lugar.</p>
      </Section>
    </>
  )
}
