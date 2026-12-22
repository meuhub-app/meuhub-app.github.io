import { ListChecks } from 'lucide-react'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const tasksModule: AppModule = {
  id: 'tasks',
  name: 'Tarefas',
  icon: ListChecks,
  path: '/tarefas',
  routes: [
    { path: '/tarefas/nova?', lazy: () => import('./TasksPage.tsx') },
    { path: '/tarefas/revisao', lazy: () => import('./ReviewPage.tsx') },
    { path: '/tarefas/listas', lazy: () => import('./ListsPage.tsx') },
  ],
  fullScreenRoutes: [{ path: '/tarefas/foco/:id?', lazy: () => import('./FocusPage.tsx') }],
  Home: lazy(() => import('./HomeBlock.tsx')),
  HomeAction: lazy(() => import('./HomeAction.tsx')),
  add: { label: 'Adicionar tarefa', path: '/tarefas/nova' },
}
