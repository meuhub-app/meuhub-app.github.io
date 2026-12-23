import { Layers } from '../../shared/icons.tsx'
import { useState } from 'react'
import { updateItem, useItems } from '../../shared/db/items.ts'
import { Check, Empty, IconButton, Pills, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'

const filters = { open: 'Para rever', done: 'Já revi' }

export function MistakesTab() {
  const mistakes = useItems('mistake')
  const subjects = useItems('subject')
  const decks = useItems('deck')
  const { open, create } = useDialogs()
  const [filter, setFilter] = useState<keyof typeof filters>('open')
  const [save, error] = useSave()
  if (!mistakes || !subjects || !decks) return null
  if (mistakes.length === 0) {
    return (
      <Empty title="Caderno de erros" text="Anote a questão que você errou, o certo e o motivo. Rever os próprios erros ensina mais do que refazer o que já sabe.">
        <button type="button" onClick={() => create('mistake')} className="button button-primary">
          Anotar um erro
        </button>
      </Empty>
    )
  }
  const list = mistakes.filter(({ reviewed }) => reviewed === (filter === 'done')).toReversed()
  return (
    <Section title="Caderno de erros" onAdd={() => create('mistake')}>
      <Pills label="Mostrar" options={filters} value={filter} onChange={setFilter} />
      <p role="alert" className="font-semibold text-danger not-empty:mt-3">
        {error}
      </p>
      <div className="mt-3">
        {list.length === 0 ? (
          <p className="card text-muted">{filter === 'open' ? 'Nenhum erro para rever.' : 'Nenhum erro revisto ainda.'}</p>
        ) : (
          <Rows label={filters[filter]}>
            {list.map((mistake) => (
              <Row
                key={mistake.id}
                title={mistake.prompt}
                lead={<Check checked={mistake.reviewed} onChange={() => save(updateItem<'mistake'>(mistake.id, { reviewed: !mistake.reviewed }))} label={`Já revi: ${mistake.prompt}`} />}
                meta={
                  <>
                    {mistake.answer && <span className="wrap-anywhere">Certo: {mistake.answer}</span>}
                    <span>{subjects.find(({ id }) => id === mistake.parentId)?.name}</span>
                  </>
                }
                onOpen={() => open(mistake.id)}
                end={
                  <IconButton
                    label={`Virar cartão: ${mistake.prompt}`}
                    icon={Layers}
                    onClick={() => create('card', { front: mistake.prompt, back: [mistake.answer, mistake.why].filter(Boolean).join('\n\n'), parentId: decks.length === 1 ? decks[0].id : null })}
                  />
                }
              />
            ))}
          </Rows>
        )}
      </div>
    </Section>
  )
}
