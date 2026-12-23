import { Hourglass } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const memoriesModule: AppModule = {
  id: 'memories',
  name: 'Lembranças',
  about: 'Linha do tempo e cápsulas',
  icon: Hourglass,
  color: 'violet',
  art: 'memories',
  path: '/lembrancas',
  routes: [{ path: '/lembrancas', lazy: () => import('./MemoriesPage.tsx') }],
  adds: [
    { label: 'Lembrança', path: '/lembrancas?novo=memory' },
    { label: 'Cápsula do tempo', path: '/lembrancas?aba=capsulas&novo=capsule' },
  ],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
}
