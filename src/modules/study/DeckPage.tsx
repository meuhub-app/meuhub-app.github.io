import { FileUp, Layers, Pencil } from '../../shared/icons.tsx'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useToday } from '../../shared/dates.ts'
import { Dialogs } from '../../shared/Dialogs.tsx'
import { useItem, useItems } from '../../shared/db/items.ts'
import { Screen } from '../../shared/Screen.tsx'
import { plural } from '../../shared/text.ts'
import { Empty, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { studyForms } from './forms.tsx'
import { ImportCards } from './ImportCards.tsx'
import { isDue, returnsIn } from './srs.ts'

const PAGE = 50

export function Component() {
  const { id = '' } = useParams()
  const deck = useItem('deck', id)
  const cards = useItems('card', id)
  const today = useToday()
  const { open, create } = useDialogs()
  const [importing, setImporting] = useState(false)
  const [shown, setShown] = useState(PAGE)
  if (deck === null) {
    return (
      <div className="screen pt-10">
        <Empty title="Este baralho não está aqui" text="Ele pode estar na lixeira.">
          <Link to="/estudo?aba=baralhos" className="button button-primary">
            Ver os baralhos
          </Link>
        </Empty>
      </div>
    )
  }
  if (!deck || !cards) return null
  const due = cards.filter((card) => isDue(card, today)).length

  return (
    <Screen
      title={deck.name}
      text={due > 0 ? `${due} para rever hoje` : cards.length > 0 ? 'Em dia' : 'Nenhum cartão ainda'}
      back={{ to: '/estudo?aba=baralhos', label: 'Baralhos' }}
      cover={{ color: deck.color, art: 'study' }}
      action={
        <>
          {due > 0 && (
            <Link to={`/estudo/revisar/${id}`} className="button button-primary">
              <Layers size={20} aria-hidden />
              Revisar
            </Link>
          )}
          <button type="button" aria-expanded={importing} onClick={() => setImporting(!importing)} className="button">
            <FileUp size={20} aria-hidden />
            Importar
          </button>
          <button type="button" onClick={() => open(id)} className="button">
            <Pencil size={18} aria-hidden />
            Editar baralho
          </button>
        </>
      }
    >
      {importing && <ImportCards deckId={id} fronts={cards.map(({ front }) => front)} today={today} onDone={() => setImporting(false)} />}
      <Section title={cards.length > 0 ? plural(cards.length, 'cartão', 'cartões') : 'Cartões'} onAdd={() => create('card', { parentId: id })}>
        {cards.length === 0 ? (
          <p className="card text-muted">Adicione um cartão por vez, ou importe vários de uma planilha.</p>
        ) : (
          <Rows label="Cartões">
            {cards
              .toReversed()
              .slice(0, shown)
              .map((card) => (
                <Row key={card.id} title={card.front} meta={<span className="line-clamp-2 wrap-anywhere">{card.back}</span>} onOpen={() => open(card.id)} end={<span className="shrink-0 text-sm font-semibold text-muted">{isDue(card, today) ? 'rever hoje' : returnsIn(card, today)}</span>} />
              ))}
          </Rows>
        )}
        {cards.length > shown && (
          <button type="button" onClick={() => setShown(shown + PAGE)} className="button mt-3">
            Mostrar mais {Math.min(PAGE, cards.length - shown)}
          </button>
        )}
      </Section>
      <Dialogs forms={studyForms} />
    </Screen>
  )
}
