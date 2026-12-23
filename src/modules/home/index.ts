import { HousePlug } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const homeModule: AppModule = {
  id: 'home',
  name: 'Casa e viagens',
  about: 'Compras, receitas e malas',
  icon: HousePlug,
  color: 'amber',
  art: 'home',
  path: '/casa',
  routes: [{ path: '/casa', lazy: () => import('./HouseholdPage.tsx') }],
  adds: [
    { label: 'Item de compra', path: '/casa?aba=compras&novo=shopping' },
    { label: 'Onde guardei', path: '/casa?aba=guardei&novo=belonging' },
    { label: 'Receita', path: '/casa?aba=receitas&novo=recipe' },
    { label: 'Viagem', path: '/casa?aba=viagens&novo=trip' },
  ],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
  calendar: () => import('./home.ts'),
}
