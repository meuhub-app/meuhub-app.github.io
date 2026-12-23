import { Layers } from '../../shared/icons.tsx'
import { Link } from 'react-router'
import { backgrounds } from '../../shared/colors.ts'
import { useToday } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { plural } from '../../shared/text.ts'
import { Empty, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { isDue } from './srs.ts'

export function DecksTab() {
  const decks = useItems('deck')
  const cards = useItems('card')
  const today = useToday()
  const { create } = useDialogs()
  if (!decks || !cards) return null
  const due = cards.filter((card) => isDue(card, today))
  if (decks.length === 0) {
    return (
      <Empty title="Aprenda com cartões" text="Você tenta lembrar, vê a resposta e diz se foi difícil. O app mostra cada cartão de novo pouco antes de você esquecer.">
        <button type="button" onClick={() => create('deck')} className="button button-primary">
          Criar baralho
        </button>
      </Empty>
    )
  }
  return (
    <>
      {due.length > 0 && (
        <Link to="/estudo/revisar" className="button button-primary button-large mt-5 px-7">
          <Layers size={20} aria-hidden />
          Revisar {plural(due.length, 'cartão', 'cartões')}
        </Link>
      )}
      <Section title="Baralhos" onAdd={() => create('deck')}>
        <ul className="grid gap-3 md:grid-cols-2">
          {decks.map((deck) => {
            const own = cards.filter(({ parentId }) => parentId === deck.id)
            const waiting = due.filter(({ parentId }) => parentId === deck.id).length
            return (
              <li key={deck.id}>
                <Link to={`/estudo/baralho/${deck.id}`} className={`on-bright flex min-h-32 flex-col rounded-[1.75rem] p-5 ${backgrounds[deck.color]}`}>
                  <span className="text-xl leading-tight font-extrabold tracking-[-0.03em] wrap-anywhere">{deck.name}</span>
                  <span className="mt-auto pt-3 font-semibold">{waiting > 0 ? `${waiting} para rever` : own.length > 0 ? 'Em dia' : 'Vazio'}</span>
                  <span>{plural(own.length, 'cartão', 'cartões')}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </Section>
    </>
  )
}
