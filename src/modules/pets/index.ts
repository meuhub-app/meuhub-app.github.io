import { PawPrint } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const petsModule: AppModule = {
  id: 'pets',
  name: 'Pets',
  about: 'Crescem com suas tarefas',
  icon: PawPrint,
  color: 'coral',
  art: 'pets',
  path: '/pets',
  routes: [{ path: '/pets', lazy: () => import('./PetsPage.tsx') }],
  HomeScene: lazy(() => import('./HomeScene.tsx')),
}
