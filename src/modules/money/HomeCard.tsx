import { Wallet } from '../../shared/icons.tsx'
import { useToday } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { formatMoney } from '../../shared/money.ts'
import { plain } from '../../shared/text.ts'
import { budgetLevel, byCategory, inMonth, sum } from './money.ts'
import { useTransactions } from './useMoney.ts'

export default function MoneyCard() {
  const today = useToday()
  const out = inMonth(useTransactions(today) ?? [], today.slice(0, 7), 'out')
  const spent = byCategory(out)
  const warning = (useItems('budget') ?? [])
    .map(({ category, cents }) => ({ category, level: budgetLevel(spent.find((group) => plain(group.category) === plain(category))?.cents ?? 0, cents) }))
    .filter(({ level }) => level !== 'ok')
    .toSorted((a) => (a.level === 'over' ? -1 : 1))[0]
  return (
    <HomeCard to="/dinheiro" title="Dinheiro" icon={Wallet} color="blue" value={formatMoney(sum(out))}>
      {warning ? `${warning.category}: ${warning.level === 'over' ? 'limite atingido' : 'perto do limite'}` : 'gastos neste mês'}
    </HomeCard>
  )
}
