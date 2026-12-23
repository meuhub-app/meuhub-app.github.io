import { CalendarArrowDown, Gift, HandCoins, Minus, Pencil, Plus, UserRound } from '../../shared/icons.tsx'
import { formatDay, useToday } from '../../shared/dates.ts'
import { Dialogs } from '../../shared/Dialogs.tsx'
import { updateItem, useItems, type Item } from '../../shared/db/items.ts'
import { downloadIcs } from '../../shared/ics.ts'
import { formatMoney } from '../../shared/money.ts'
import { Screen } from '../../shared/Screen.tsx'
import { Share } from '../../shared/Share.tsx'
import { plural } from '../../shared/text.ts'
import { Check, Empty, IconButton, Row, Rows, Section, Stat, Stats } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useTab } from '../../shared/useTab.tsx'
import { peopleForms } from './forms.tsx'
import { ageOn, birthdayEvents, hangoutText, nextBirthday, splitText } from './people.ts'

const tabs = { aniversarios: 'Aniversários', emprestimos: 'Empréstimos', roles: 'Rolês' }

export function Component() {
  const [tab, nav] = useTab(tabs)
  const today = useToday()
  const people = useItems('person')
  const loans = useItems('loan')
  if (!people || !loans) return null
  const names = [...new Set([...people.map(({ name }) => name), ...loans.map(({ who }) => who)])]
  return (
    <Screen title="Pessoas" text={people.length === 0 ? 'Quem importa para você' : plural(people.length, 'pessoa', 'pessoas')} cover={{ color: 'pink', art: 'people' }}>
      {nav}
      {tab === 'aniversarios' && <Birthdays people={people} today={today} />}
      {tab === 'emprestimos' && <Loans loans={loans} today={today} />}
      {tab === 'roles' && <Hangouts today={today} />}
      <Dialogs forms={peopleForms(names)} />
    </Screen>
  )
}

function Birthdays({ people, today }: { people: Item<'person'>[]; today: string }) {
  const { open, create } = useDialogs()
  if (people.length === 0) {
    return (
      <Empty title="Não esqueça nenhum aniversário" text="Eles aparecem aqui, no Início e na Agenda. Guarde também ideias de presente.">
        <button type="button" onClick={() => create('person')} className="button button-primary">
          Adicionar pessoa
        </button>
      </Empty>
    )
  }
  const list = people.map((person) => ({ person, next: person.birthday && nextBirthday(person.birthday, today) })).toSorted((a, b) => ((a.next ?? '9999') < (b.next ?? '9999') ? -1 : 1))
  return (
    <Section title="Pessoas" onAdd={() => create('person')}>
      <Rows label="Pessoas">
        {list.map(({ person, next }) => {
          const age = next && ageOn(person, next)
          const ideas = person.gifts.filter(({ done }) => !done).length
          return (
            <Row
              key={person.id}
              title={person.name}
              icon={UserRound}
              color="pink"
              meta={
                <>
                  <span>{next ? `${age ? `Faz ${plural(age, 'ano', 'anos')}` : 'Aniversário'} ${/^\d/.test(formatDay(next, today)) ? `em ${formatDay(next, today)}` : formatDay(next, today)}` : 'Sem aniversário anotado'}</span>
                  {ideas > 0 && (
                    <span className="flex items-center gap-1">
                      <Gift size={14} aria-hidden />
                      {plural(ideas, 'ideia', 'ideias')}
                    </span>
                  )}
                </>
              }
              onOpen={() => open(person.id)}
            />
          )
        })}
      </Rows>
      {list.some(({ next }) => next) && (
        <div className="mt-4 grid justify-items-start gap-2">
          <button type="button" onClick={() => downloadIcs(birthdayEvents(people, today), 'aniversarios.ics')} className="button">
            <CalendarArrowDown size={20} aria-hidden />
            Baixar para o calendário
          </button>
          <p className="max-w-prose text-sm text-muted">Com o app fechado, ele não avisa. O calendário do celular avisa na véspera, todos os anos.</p>
        </div>
      )}
    </Section>
  )
}

function Loans({ loans, today }: { loans: Item<'loan'>[]; today: string }) {
  const { open, create } = useDialogs()
  const [save, error] = useSave()
  const pending = loans.filter(({ returned }) => !returned)
  const total = (direction: string) => formatMoney(pending.filter((loan) => loan.direction === direction).reduce((sum, { cents }) => sum + (cents ?? 0), 0))
  const groups = [
    { title: 'Me devem', list: pending.filter(({ direction }) => direction === 'lent') },
    { title: 'Eu devo', list: pending.filter(({ direction }) => direction === 'borrowed') },
    { title: 'Resolvidos', list: loans.filter(({ returned }) => returned) },
  ]
  return (
    <>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      {loans.length === 0 && (
        <Empty title="Empréstimos e combinados" text="O livro que você emprestou, o dinheiro do lanche, a promessa de ajudar no trabalho.">
          <button type="button" onClick={() => create('loan')} className="button button-primary">
            Anotar
          </button>
        </Empty>
      )}
      {pending.some(({ cents }) => cents) && (
        <Stats>
          <Stat label="Me devem" value={total('lent')} />
          <Stat label="Eu devo" value={total('borrowed')} />
        </Stats>
      )}
      {groups.map(
        ({ title, list }) =>
          list.length > 0 && (
            <Section key={title} title={title} onAdd={title === 'Resolvidos' ? undefined : () => create('loan', { what: '', direction: title === 'Eu devo' ? 'borrowed' : 'lent', who: '', cents: null, day: today, due: null, returned: false })}>
              <Rows label={title}>
                {list
                  .toSorted((a, b) => ((a.due ?? '9999') < (b.due ?? '9999') ? -1 : 1))
                  .map((loan) => (
                    <Row
                      key={loan.id}
                      title={loan.what}
                      lead={<Check checked={loan.returned} label={`Resolvido: ${loan.what}`} onChange={() => save(updateItem<'loan'>(loan.id, { returned: !loan.returned }))} />}
                      done={loan.returned}
                      meta={
                        <>
                          <span>{loan.who}</span>
                          {loan.due && !loan.returned && <span className={loan.due < today ? 'font-semibold text-danger' : ''}>{loan.due < today ? `Venceu: ${formatDay(loan.due, today)}` : `Até ${formatDay(loan.due, today)}`}</span>}
                        </>
                      }
                      end={loan.cents !== null && <span className="shrink-0 font-bold tabular-nums">{formatMoney(loan.cents)}</span>}
                      onOpen={() => open(loan.id)}
                    />
                  ))}
              </Rows>
            </Section>
          ),
      )}
    </>
  )
}

function Hangouts({ today }: { today: string }) {
  const hangouts = useItems('hangout')
  const { create } = useDialogs()
  if (!hangouts) return null
  if (hangouts.length === 0) {
    return (
      <Empty title="Planeje o próximo rolê" text="Junte as opções, conte os votos e veja quanto fica para cada um.">
        <button type="button" onClick={() => create('hangout')} className="button button-primary">
          Planejar rolê
        </button>
      </Empty>
    )
  }
  const past = ({ day }: Item<'hangout'>) => day !== null && day < today
  return (
    <Section title="Rolês" onAdd={() => create('hangout')}>
      <ul className="grid items-start gap-3 lg:grid-cols-2">
        {hangouts
          .toSorted((a, b) => Number(past(a)) - Number(past(b)) || ((a.day ?? '9999') < (b.day ?? '9999') ? -1 : 1))
          .map((hangout) => (
            <HangoutCard key={hangout.id} hangout={hangout} today={today} />
          ))}
      </ul>
    </Section>
  )
}

function HangoutCard({ hangout, today }: { hangout: Item<'hangout'>; today: string }) {
  const { open } = useDialogs()
  const [save, error] = useSave()
  const { id, title, day, people, options, chosen } = hangout
  const change = (changes: Partial<Item<'hangout'>>) => save(updateItem<'hangout'>(id, changes))
  const vote = (index: number, amount: number) => change({ options: options.with(index, { ...options[index], votes: Math.max(0, options[index].votes + amount) }) })
  return (
    <li className="card grid gap-3">
      <div className="flex items-center gap-2">
        <h3 className="min-w-0 flex-1 text-lg leading-tight font-bold wrap-anywhere">
          {title}
          <span className="block text-sm font-medium text-muted">
            {day ? formatDay(day, today) : 'Sem dia marcado'}
            {people.length > 0 && `, com ${people.join(', ')}`}
          </span>
        </h3>
        <IconButton label={`Editar: ${title}`} icon={Pencil} onClick={() => open(id)} />
      </div>
      {options.length === 0 && <p className="text-muted">Edite para pôr as opções do que fazer.</p>}
      <ul className="grid gap-2">
        {options.map((option, i) => (
          <li key={option.id} className={`grid gap-2 rounded-2xl p-3 ${option.id === chosen ? 'bg-soft' : 'bg-page'}`}>
            <p className="font-semibold wrap-anywhere">{option.name}</p>
            {option.cents > 0 && (
              <p className="flex items-start gap-1.5 text-sm text-muted">
                <HandCoins size={16} aria-hidden className="mt-0.5 shrink-0" />
                {formatMoney(option.cents)}: {splitText(option.cents, people.length + 1)}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-1">
              <IconButton label={`Tirar um voto: ${option.name}`} icon={Minus} disabled={option.votes === 0} onClick={() => vote(i, -1)} />
              <span className="min-w-16 text-center font-semibold">{plural(option.votes, 'voto', 'votos')}</span>
              <IconButton label={`Mais um voto: ${option.name}`} icon={Plus} onClick={() => vote(i, 1)} />
              <button type="button" aria-pressed={option.id === chosen} onClick={() => change({ chosen: option.id === chosen ? null : option.id })} className="toggle ml-auto rounded-full px-4 font-semibold">
                {option.id === chosen ? 'Escolhido' : 'Escolher'}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p role="alert" className="font-semibold text-danger empty:hidden">
        {error}
      </p>
      <Share label="Mandar para o grupo" text={() => hangoutText(hangout, today)} />
    </li>
  )
}
