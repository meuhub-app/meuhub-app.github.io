import { Wallet } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const moneyModule: AppModule = {
  id: 'money',
  name: 'Dinheiro',
  about: 'Gastos, contas e objetivos',
  icon: Wallet,
  color: 'blue',
  art: 'money',
  path: '/dinheiro',
  routes: [{ path: '/dinheiro', lazy: () => import('./MoneyPage.tsx') }],
  adds: [
    {
      label: 'Gasto ou entrada',
      path: '/dinheiro?novo=transaction',
      understand: async (text, today) => (/^\s*(gastei|paguei|recebi)\s/i.test(text) ? (await import('./money.ts')).understandSpending(text, today) : null),
    },
  ],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
}
