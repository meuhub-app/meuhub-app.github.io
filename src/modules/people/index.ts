import { Users } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const peopleModule: AppModule = {
  id: 'people',
  name: 'Pessoas',
  about: 'Aniversários, combinados e rolês',
  icon: Users,
  color: 'pink',
  art: 'people',
  path: '/pessoas',
  routes: [{ path: '/pessoas', lazy: () => import('./PeoplePage.tsx') }],
  adds: [
    { label: 'Pessoa', path: '/pessoas?novo=person' },
    { label: 'Empréstimo ou combinado', path: '/pessoas?aba=emprestimos&novo=loan' },
    { label: 'Rolê', path: '/pessoas?aba=roles&novo=hangout' },
  ],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
  calendar: () => import('./people.ts'),
}
