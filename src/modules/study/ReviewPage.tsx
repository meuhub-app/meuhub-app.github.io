import { Undo2 } from '../../shared/icons.tsx'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useToday } from '../../shared/dates.ts'
import { createItem, listItems, updateItem, type Item } from '../../shared/db/items.ts'
import { plural } from '../../shared/text.ts'
import { useSave } from '../../shared/useSave.ts'
import { FullScreen } from './FullScreen.tsx'
import { answers, isDue, returnsIn, review, type Answer, type Card } from './srs.ts'

/** Uma parada longa em um cartão não é estudo: cada resposta conta no máximo 1 minuto. */
const MAX_PER_CARD = 60_000

export function Component() {
  const { id } = useParams()
  const today = useToday()
  const [decks, setDecks] = useState<Item<'deck'>[]>([])
  const [queue, setQueue] = useState<Card[]>()
  const [shown, setShown] = useState(false)
  const [count, setCount] = useState(0)
  const [last, setLast] = useState<{ queue: Card[] }>()
  const [save, error] = useSave()
  const studied = useRef(0)
  const since = useRef(0)
  const busy = useRef(false)

  useEffect(() => {
    let current = true
    Promise.all([listItems('card', id), listItems('deck')]).then(([cards, allDecks]) => {
      if (!current) return
      setDecks(allDecks)
      setQueue(cards.filter((card) => isDue(card, today)).toSorted((a, b) => (a.due < b.due ? -1 : 1)))
      since.current = Date.now()
    })
    return () => {
      current = false
    }
    // A fila é montada uma vez: virar o dia no meio da revisão não pode recomeçar tudo.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const record = useEffectEvent(() => {
    const minutes = Math.round(studied.current / 60_000)
    studied.current = 0
    if (minutes < 1) return
    const subject = decks.find((deck) => deck.id === id)?.parentId ?? null
    createItem('session', { day: today, start: new Date(Date.now() - minutes * 60_000).toISOString(), minutes, type: 'review' }, { parentId: subject }).catch(console.error)
  })
  // Ao sair, por qualquer caminho, guarda o tempo de revisão.
  useEffect(() => () => record(), [])

  const card = queue?.[0]
  const color = decks.find((deck) => deck.id === card?.parentId)?.color ?? 'cyan'

  async function answer(choice: Answer) {
    if (!card || !shown || busy.current) return
    busy.current = true
    const memory = review(card, choice, today)
    if (await save(updateItem<'card'>(card.id, memory))) {
      studied.current += Math.min(MAX_PER_CARD, Date.now() - since.current)
      since.current = Date.now()
      setLast({ queue: queue! })
      setQueue(choice === 'again' ? [...queue!.slice(1), { ...card, ...memory }] : queue!.slice(1))
      setCount(count + 1)
      setShown(false)
    }
    busy.current = false
  }

  async function undo() {
    const { due, interval, ease, reps, id: cardId } = last!.queue[0]
    if (!(await save(updateItem<'card'>(cardId, { due, interval, ease, reps })))) return
    setQueue(last!.queue)
    setLast(undefined)
    setCount(count - 1)
    setShown(true)
  }

  const press = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.repeat || document.querySelector('dialog[open]')) return
    const choice = (Object.keys(answers) as Answer[])[Number(event.key) - 1]
    if (choice) answer(choice)
  })
  useEffect(() => {
    document.addEventListener('keydown', press)
    return () => document.removeEventListener('keydown', press)
  }, [])

  if (!queue) return null
  return (
    <FullScreen color={card ? color : 'done'} back={id ? `/estudo/baralho/${id}` : '/estudo?aba=baralhos'} note={card ? (queue.length === 1 ? 'Último cartão' : `Faltam ${queue.length}`) : undefined}>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      {card ? (
        <>
          <div className="my-auto grid gap-6 py-8">
            <h1 className="text-[clamp(1.75rem,6vw,3rem)] leading-[1.1] font-extrabold tracking-[-0.035em] whitespace-pre-wrap wrap-anywhere">{card.front}</h1>
            <div aria-live="polite">{shown && <p className="border-t-2 border-current pt-6 text-xl font-medium whitespace-pre-wrap wrap-anywhere">{card.back}</p>}</div>
          </div>
          {shown ? (
            <div role="group" aria-label="Como foi?" className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {(Object.keys(answers) as Answer[]).map((choice, i) => (
                <button key={choice} type="button" onClick={() => answer(choice)} title={`Tecla ${i + 1}`} className={`button button-large flex-col gap-0! py-2 ${choice === 'good' ? 'button-primary' : ''}`}>
                  {answers[choice]}
                  <span className="text-sm font-medium">{returnsIn(review(card, choice, today), today)}</span>
                </button>
              ))}
            </div>
          ) : (
            <button key={`${card.id} ${count}`} type="button" autoFocus onClick={() => setShown(true)} className="button button-primary button-large">
              Mostrar resposta
            </button>
          )}
        </>
      ) : (
        <div className="my-auto">
          <h1 className="text-[clamp(2.25rem,9vw,4rem)] leading-[1.02] font-extrabold tracking-[-0.045em] text-balance">{count > 0 ? 'Revisão terminada' : 'Nada para rever agora'}</h1>
          <p className="mt-4 text-lg font-medium">{count > 0 ? `Você deu ${plural(count, 'resposta', 'respostas')}.` : 'Os cartões voltam no dia certo.'}</p>
          <Link to={id ? `/estudo/baralho/${id}` : '/estudo?aba=baralhos'} replace className="button button-primary button-large mt-6 px-7">
            Ver {id ? 'o baralho' : 'os baralhos'}
          </Link>
        </div>
      )}
      {last && (
        <button type="button" onClick={undo} className="button mt-3 self-center">
          <Undo2 size={20} aria-hidden />
          Desfazer a última resposta
        </button>
      )}
    </FullScreen>
  )
}
