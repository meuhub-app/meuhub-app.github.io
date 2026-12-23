import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight, TriangleAlert } from '../../shared/icons.tsx'
import { parseISO } from 'date-fns'
import { formatDay } from '../../shared/dates.ts'
import type { Item } from '../../shared/db/items.ts'
import { formatMoney } from '../../shared/money.ts'
import { plain } from '../../shared/text.ts'
import { IconButton, Meter, Row, Rows, Section, Stat, Stats } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { budgetLevel, byCategory, inMonth, otherMonth, sum, type Transaction } from './money.ts'

const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })

interface MonthTabProps {
  transactions: Transaction[]
  budgets: Item<'budget'>[]
  month: string
  onMonth: (month: string) => void
  today: string
}

export function MonthTab({ transactions, budgets, month, onMonth, today }: MonthTabProps) {
  const { open, create } = useDialogs()
  const out = inMonth(transactions, month, 'out')
  const income = inMonth(transactions, month, 'in')
  const left = sum(income) - sum(out)
  const spent = byCategory(out)
  const list = [...out, ...income].toSorted((a, b) => (`${a.day}${a.createdAt}` < `${b.day}${b.createdAt}` ? 1 : -1))
  return (
    <>
      <div className="mt-5 flex items-center gap-2">
        <IconButton label="Mês anterior" icon={ChevronLeft} onClick={() => onMonth(otherMonth(month, -1))} />
        <IconButton label="Próximo mês" icon={ChevronRight} onClick={() => onMonth(otherMonth(month, 1))} />
        <h2 className="heading flex-1 first-letter:uppercase">{monthName.format(parseISO(`${month}-01`))}</h2>
      </div>
      <Stats>
        <Stat label="Entrou" value={formatMoney(sum(income))} />
        <Stat label="Saiu" value={formatMoney(sum(out))} />
        <Stat label={left < 0 ? 'Faltou' : 'Sobrou'} value={formatMoney(Math.abs(left))} />
      </Stats>
      <Section title="Lançamentos" onAdd={() => create('transaction')}>
        {list.length === 0 ? (
          <p className="card text-muted">Nada anotado neste mês. No botão “+”, também dá para escrever “gastei 12,50 lanche”.</p>
        ) : (
          <Rows label="Lançamentos">
            {list.map((item) => (
              <Row
                key={item.id}
                title={item.note || item.category}
                icon={item.type === 'in' ? ArrowDownLeft : ArrowUpRight}
                color={item.type === 'in' ? 'cyan' : 'blue'}
                meta={
                  <>
                    <span>{formatDay(item.day, today)}</span>
                    {item.note && <span>{item.category}</span>}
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
        )}
      </Section>
      <Section title="Limites do mês" onAdd={() => create('budget')}>
        {budgets.length === 0 ? (
          <p className="card text-muted">Escolha um limite para uma categoria, e o app avisa quando chegar a 80% e a 100% dele.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {budgets.map((budget) => {
              const used = spent.find(({ category }) => plain(category) === plain(budget.category))?.cents ?? 0
              const level = budgetLevel(used, budget.cents)
              return (
                <li key={budget.id}>
                  <button type="button" onClick={() => open(budget.id)} className="card grid w-full gap-2 text-left">
                    <span className="flex flex-wrap justify-between gap-x-3">
                      <span className="font-bold wrap-anywhere">{budget.category}</span>
                      <span className="text-muted">
                        {formatMoney(used)} de {formatMoney(budget.cents)}
                      </span>
                    </span>
                    <Meter value={used} max={budget.cents} color={level === 'over' ? 'danger' : 'amber'} label={`${Math.round((used / budget.cents) * 100)}% do limite`} />
                    <span className={`flex items-center gap-1.5 text-sm font-semibold ${level === 'over' ? 'text-danger' : level === 'near' ? '' : 'font-normal text-muted'}`}>
                      {level !== 'ok' && <TriangleAlert size={16} aria-hidden />}
                      {used > budget.cents ? `Passou ${formatMoney(used - budget.cents)} do limite` : level === 'over' ? 'Chegou no limite' : `${level === 'near' ? 'Perto do limite: restam' : 'Restam'} ${formatMoney(budget.cents - used)}`}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Section>
    </>
  )
}
