import { ListChecks } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const tasksModule: AppModule = {
  id: 'tasks',
  name: 'Tarefas',
  about: 'O que fazer, e quando',
  icon: ListChecks,
  color: 'coral',
  art: 'tasks',
  path: '/tarefas',
  routes: [
    { path: '/tarefas/nova?', lazy: () => import('./TasksPage.tsx') },
    { path: '/receber', lazy: () => import('./ReceivePage.tsx') },
    { path: '/tarefas/revisao', lazy: () => import('./ReviewPage.tsx') },
    { path: '/tarefas/listas', lazy: () => import('./ListsPage.tsx') },
  ],
  fullScreenRoutes: [{ path: '/tarefas/foco/:id?', lazy: () => import('./FocusPage.tsx') }],
  Home: lazy(() => import('./HomeBlock.tsx')),
  HomeAction: lazy(() => import('./HomeAction.tsx')),
  adds: [{ label: 'Tarefa', path: '/tarefas/nova' }],
  calendar: () => import('./calendar.ts'),
}
