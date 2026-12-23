import { Repeat, Tv } from '../../shared/icons.tsx'
import { formatDay } from '../../shared/dates.ts'
import type { Item } from '../../shared/db/items.ts'
import { formatMoney } from '../../shared/money.ts'
import { nextDate, repeatText } from '../../shared/repeat.ts'
import { Empty, Row, Rows, Section, Stat, Stats } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { monthlyCents } from './money.ts'

export function RecurringTab({ recurring, today }: { recurring: Item<'recurring'>[]; today: string }) {
  const { open, create } = useDialogs()
  if (recurring.length === 0) {
    return (
      <Empty title="Contas que se repetem" text="Assinaturas, mesada, mensalidade. O app anota cada uma no dia certo, uma vez só. Ele não paga nada.">
        <button type="button" onClick={() => create('recurring')} className="button button-primary">
          Adicionar conta
        </button>
      </Empty>
    )
  }
  const list = recurring.map((item) => {
    const next = item.repeat.anchor > today ? item.repeat.anchor : nextDate(item.repeat, today)
    return { item, next: item.until && next > item.until ? null : next }
  })
  const monthly = (keep: (item: Item<'recurring'>) => boolean) => formatMoney(list.filter(({ item, next }) => next && keep(item)).reduce((total, { item }) => total + monthlyCents(item), 0))
  return (
    <>
      <Stats>
        <Stat label="Assinaturas, por mês" value={monthly(({ type, subscription }) => type === 'out' && subscription)} />
        <Stat label="Todas as contas, por mês" value={monthly(({ type }) => type === 'out')} />
        <Stat label="Entradas, por mês" value={monthly(({ type }) => type === 'in')} />
      </Stats>
      <Section title="Contas" onAdd={() => create('recurring')}>
        <Rows label="Contas que se repetem">
          {list
            .toSorted((a, b) => ((a.next ?? '9999') < (b.next ?? '9999') ? -1 : 1))
            .map(({ item, next }) => (
              <Row
                key={item.id}
                title={item.note || item.category}
                icon={item.subscription ? Tv : Repeat}
                color={item.type === 'in' ? 'cyan' : 'violet'}
                done={!next}
                meta={
                  <>
                    <span>{next ? `Próxima: ${formatDay(next, today)}` : 'Terminou'}</span>
                    <span>{repeatText(item.repeat)}</span>
                  </>
                }
                end={
                  <span className="shrink-0 font-bold tabular-nums">
                    {item.type === 'in' ? '+' : '−'} {formatMoney(item.cents)}
                  </span>
                }
                onOpen={() => open(item.id)}
              />
            ))}
        </Rows>
      </Section>
    </>
  )
}
