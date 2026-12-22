import { parseISO } from 'date-fns'
import { useState } from 'react'
import { formatMoney } from '../../shared/money.ts'
import { Bars, Empty, Pills, Section } from '../../shared/ui.tsx'
import { byCategory, inMonth, otherMonth, sum, type Transaction } from './money.ts'

const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'long' })
const periods = { month: 'Este mês', half: '6 meses' }

export function ChartsTab({ transactions, today }: { transactions: Transaction[]; today: string }) {
  const [period, setPeriod] = useState<keyof typeof periods>('month')
  if (transactions.length === 0) return <Empty title="Os gráficos aparecem com os lançamentos" text="Anote gastos e entradas na parte Mês." />
  const months = Array.from({ length: 6 }, (_, i) => otherMonth(today.slice(0, 7), i - 5))
  const bars = (type: Transaction['type']) =>
    months.map((month) => {
      const value = sum(inMonth(transactions, month, type))
      return { label: monthName.format(parseISO(`${month}-01`)), value, text: formatMoney(value) }
    })
  const categories = byCategory((period === 'month' ? months.slice(-1) : months).flatMap((month) => inMonth(transactions, month, 'out')))
  return (
    <>
      <Section title="Gastos por categoria" action={<Pills label="Período" options={periods} value={period} onChange={setPeriod} />}>
        {categories.length === 0 ? (
          <p className="card text-muted">Nenhum gasto neste período.</p>
        ) : (
          <div className="card">
            <Bars label="Gastos por categoria" bars={categories.map(({ category, cents }) => ({ label: category, value: cents, text: formatMoney(cents) }))} />
          </div>
        )}
      </Section>
      <div className="grid gap-x-3 lg:grid-cols-2">
        <Section title="Gastos por mês">
          <div className="card">
            <Bars label="Gastos por mês" bars={bars('out')} />
          </div>
        </Section>
        <Section title="Entradas por mês">
          <div className="card">
            <Bars label="Entradas por mês" color="cyan" bars={bars('in')} />
          </div>
        </Section>
      </div>
    </>
  )
}
