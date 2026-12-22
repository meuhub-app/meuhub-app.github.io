import { useState } from 'react'
import { useToday } from '../../shared/dates.ts'
import { Dialogs } from '../../shared/Dialogs.tsx'
import { useItems } from '../../shared/db/items.ts'
import { formatMoney } from '../../shared/money.ts'
import { Screen } from '../../shared/Screen.tsx'
import { useTab } from '../../shared/useTab.tsx'
import { ChartsTab } from './ChartsTab.tsx'
import { moneyForms } from './forms.tsx'
import { GoalsTab } from './GoalsTab.tsx'
import { categoriesOf, inMonth, sum } from './money.ts'
import { MonthTab } from './MonthTab.tsx'
import { RecurringTab } from './RecurringTab.tsx'
import { useTransactions } from './useMoney.ts'

const tabs = { mes: 'Mês', graficos: 'Gráficos', repete: 'Se repete', objetivos: 'Objetivos' }

export function Component() {
  const [tab, nav] = useTab(tabs)
  const today = useToday()
  const [month, setMonth] = useState(today.slice(0, 7))
  const transactions = useTransactions(today)
  const recurring = useItems('recurring')
  const budgets = useItems('budget')
  if (!transactions || !recurring || !budgets) return null
  return (
    <Screen title="Dinheiro" text={`${formatMoney(sum(inMonth(transactions, today.slice(0, 7), 'out')))} gastos neste mês`} cover={{ color: 'blue', art: 'money' }}>
      {nav}
      {tab === 'mes' && <MonthTab transactions={transactions} budgets={budgets} month={month} onMonth={setMonth} today={today} />}
      {tab === 'graficos' && <ChartsTab transactions={transactions} today={today} />}
      {tab === 'repete' && <RecurringTab recurring={recurring} today={today} />}
      {tab === 'objetivos' && <GoalsTab today={today} />}
      <Dialogs forms={moneyForms(categoriesOf([...transactions, ...recurring, ...budgets]), budgets)} />
    </Screen>
  )
}
