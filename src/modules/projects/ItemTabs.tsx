import { Bug, Lightbulb, Map, Package, Pencil, Zap } from '../../shared/icons.tsx'
import { Code } from '../../shared/Code.tsx'
import { updateItem, useItems } from '../../shared/db/items.ts'
import { plural } from '../../shared/text.ts'
import { Check, IconButton, Row, Rows, Section, Stat, Stats } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { projectForms } from './forms.tsx'
import { bugStatuses, itemTypes, severities, type Project } from './projects.ts'

const order = { high: 0, medium: 1, low: 2 }

export function BugsTab({ project }: { project: Project }) {
  const bugs = useItems('bug', project.id)
  const { open, create } = useDialogs()
  const [save, error] = useSave()
  if (!bugs) return null
  return (
    <Section title={bugs.length > 0 ? plural(bugs.filter(({ status }) => status !== 'fixed').length, 'bug aberto', 'bugs abertos') : 'Bugs'} onAdd={() => create('bug', { parentId: project.id })}>
      <p role="alert" className="font-semibold text-danger not-empty:mb-3">
        {error}
      </p>
      {bugs.length === 0 ? (
        <p className="card text-muted">Achou um erro? Anote como fazer ele acontecer de novo: é metade do conserto.</p>
      ) : (
        <Rows label="Bugs">
          {bugs
            .toSorted((a, b) => Number(a.status === 'fixed') - Number(b.status === 'fixed') || order[a.severity] - order[b.severity])
            .map((bug) => (
              <Row
                key={bug.id}
                title={bug.title}
                lead={<Check checked={bug.status === 'fixed'} label={`Corrigido: ${bug.title}`} onChange={() => save(updateItem<'bug'>(bug.id, { status: bug.status === 'fixed' ? 'open' : 'fixed' }))} />}
                done={bug.status === 'fixed'}
                meta={
                  <>
                    <span className={bug.severity === 'high' && bug.status !== 'fixed' ? 'font-semibold text-danger' : ''}>Gravidade {severities[bug.severity].toLowerCase()}</span>
                    <span>{bugStatuses[bug.status]}</span>
                  </>
                }
                end={<Bug size={18} aria-hidden className="shrink-0 text-muted" />}
                onOpen={() => open(bug.id)}
              />
            ))}
        </Rows>
      )}
    </Section>
  )
}

export function IdeasTab({ project }: { project: Project }) {
  const ideas = useItems('idea', project.id)
  const { open, create } = useDialogs()
  if (!ideas) return null
  return (
    <Section title="Banco de ideias" onAdd={() => create('idea', { parentId: project.id })}>
      {ideas.length === 0 ? (
        <p className="card text-muted">Guarde aqui o que ainda não vai fazer, para não perder nem se distrair.</p>
      ) : (
        <Rows label="Ideias">
          {ideas.toReversed().map((idea) => (
            <Row key={idea.id} title={idea.title} icon={Lightbulb} color="amber" meta={idea.text && <span className="line-clamp-2 whitespace-pre-line">{idea.text}</span>} onOpen={() => open(idea.id)} />
          ))}
        </Rows>
      )}
    </Section>
  )
}

export function CodeTab({ project }: { project: Project }) {
  const snippets = useItems('snippet', project.id)
  const { open, create } = useDialogs()
  if (!snippets) return null
  return (
    <Section title="Trechos de código" onAdd={() => create('snippet', { parentId: project.id })}>
      {snippets.length === 0 ? (
        <p className="card text-muted">Guarde o que você usa de novo em outros lugares do projeto.</p>
      ) : (
        <ul className="grid items-start gap-3 lg:grid-cols-2">
          {snippets.map((snippet) => (
            <li key={snippet.id} className="card grid gap-3 *:min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="min-w-0 flex-1 font-bold wrap-anywhere">{snippet.title}</h3>
                <IconButton label={`Editar: ${snippet.title}`} icon={Pencil} onClick={() => open(snippet.id)} />
              </div>
              <Code code={snippet.code} language={snippet.language} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}

const icons = { mechanic: Zap, item: Package, map: Map }
const plurals = { mechanic: 'Mecânicas', item: 'Itens', map: 'Mapas' }

/** O que só existe em jogo. O preço é em Robux, e não se mistura com o módulo Dinheiro. */
export function GameTab({ project }: { project: Project }) {
  const items = useItems('gameItem', project.id)
  const { open, create } = useDialogs()
  if (!items) return null
  const priced = items.filter(({ robux }) => robux)
  return (
    <>
      <Stats>
        <Stat label="Partes do jogo" value={items.length} />
        <Stat label="À venda" value={priced.length} note={priced.length > 0 ? `De ${Math.min(...priced.map(({ robux }) => robux!))} a ${Math.max(...priced.map(({ robux }) => robux!))} Robux` : undefined} />
      </Stats>
      {(Object.keys(itemTypes) as (keyof typeof itemTypes)[]).map((type) => {
        const list = items.filter((item) => item.type === type)
        return (
          <Section key={type} title={plurals[type]} onAdd={() => create('gameItem', { ...projectForms.gameItem!.start(), type, parentId: project.id })}>
            {list.length === 0 ? (
              <p className="card text-muted">Nada aqui ainda.</p>
            ) : (
              <Rows label={plurals[type]}>
                {list.map((item) => (
                  <Row
                    key={item.id}
                    title={item.name}
                    icon={icons[type]}
                    color={project.color}
                    meta={item.description && <span className="line-clamp-2">{item.description}</span>}
                    end={item.robux !== null && <span className="shrink-0 font-bold">{item.robux.toLocaleString('pt-BR')} Robux</span>}
                    onOpen={() => open(item.id)}
                  />
                ))}
              </Rows>
            )}
          </Section>
        )
      })}
    </>
  )
}
