import { Flame } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const habitsModule: AppModule = {
  id: 'habits',
  name: 'Hábitos',
  about: 'Sequências, níveis e missões',
  icon: Flame,
  color: 'amber',
  art: 'habits',
  path: '/habitos',
  routes: [{ path: '/habitos', lazy: () => import('./HabitsPage.tsx') }],
  adds: [{ label: 'Hábito', path: '/habitos?novo=habit' }],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
}
