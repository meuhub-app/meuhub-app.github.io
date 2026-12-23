import { useLiveQuery } from 'dexie-react-hooks'
import { Star } from '../shared/icons.tsx'
import { useDeferredValue, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { Screen } from '../shared/Screen.tsx'
import { Empty, Row, Rows, Section } from '../shared/ui.tsx'
import { countTags, readAll, search, type Found } from './search.ts'
import { useModules } from './useModules.ts'

const SHOWN = 30

export function Component() {
  const all = useLiveQuery(readAll)
  const modules = useModules()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const typed = useDeferredValue(query)
  // Módulo desligado some da busca, mas os dados continuam guardados.
  const items = useMemo(() => all?.filter(({ module }) => modules.some(({ id }) => id === module)), [all, modules])
  const results = useMemo(() => items && search(items, typed), [items, typed])
  const write = (q: string) => setParams(q ? { q } : {}, { replace: true })

  return (
    <Screen title="Busca" cover={{ color: 'blue', art: 'search' }}>
      <input
        type="search"
        autoFocus
        aria-label="Buscar em tudo"
        placeholder="Buscar em tudo"
        autoComplete="off"
        enterKeyHint="search"
        value={query}
        onChange={(event) => write(event.target.value)}
        className="field field-title mt-4 bg-surface"
      />
      {items && !query.trim() && <Start items={items} onTag={(tag) => write(`#${tag}`)} />}
      {results && query.trim() && (
        <>
          <p role="status" className="sr-only">
            {results.length} encontrados
          </p>
          {results.length === 0 && <Empty title="Nada encontrado" text="Tente uma palavra só, ou parte dela. A busca não olha a lixeira." />}
          {modules.map(({ id, name, icon, color }) => {
            const group = results.filter(({ module }) => module === id)
            return (
              group.length > 0 && (
                <Section key={id} title={name}>
                  <Rows label={name}>
                    {group.slice(0, SHOWN).map((item) => (
                      <Row key={item.id} to={item.path} title={item.title} icon={icon} color={color} meta={<Meta item={item} />} />
                    ))}
                  </Rows>
                  {group.length > SHOWN && <p className="mt-2 text-muted">E mais {group.length - SHOWN}. Escreva mais uma palavra para diminuir a lista.</p>}
                </Section>
              )
            )
          })}
        </>
      )}
    </Screen>
  )
}

/** Antes de digitar: os favoritos e as etiquetas. */
function Start({ items, onTag }: { items: Found[]; onTag: (tag: string) => void }) {
  const favorites = items.filter(({ favorite }) => favorite)
  const tags = countTags(items)
  return (
    <>
      <p className="mt-3 text-muted">Procura em tarefas e em todos os módulos ligados. No PC, Ctrl+K abre esta tela.</p>
      {favorites.length > 0 && (
        <Section title="Favoritos">
          <Rows label="Favoritos">
            {favorites.map((item) => (
              <Row key={item.id} to={item.path} title={item.title} icon={Star} color="amber" meta={<Meta item={item} />} />
            ))}
          </Rows>
        </Section>
      )}
      {tags.length > 0 && (
        <Section title="Etiquetas">
          <div className="flex flex-wrap gap-2">
            {tags.map(({ name, count }) => (
              <button key={name} type="button" onClick={() => onTag(name)} className="button rounded-full px-4">
                #{name}
                <span className="text-sm text-muted">{count}</span>
              </button>
            ))}
          </div>
        </Section>
      )}
    </>
  )
}

function Meta({ item }: { item: Found }) {
  return (
    <>
      <span>{item.label}</span>
      {item.tags.map((tag) => (
        <span key={tag}>#{tag}</span>
      ))}
    </>
  )
}
