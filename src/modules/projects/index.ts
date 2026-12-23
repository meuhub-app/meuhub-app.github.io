import { FolderKanban } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const projectsModule: AppModule = {
  id: 'projects',
  name: 'Projetos',
  about: 'Quadro, bugs, ideias e código',
  icon: FolderKanban,
  color: 'pink',
  art: 'projects',
  path: '/projetos',
  routes: [
    { path: '/projetos', lazy: () => import('./ProjectsPage.tsx') },
    { path: '/projetos/:id', lazy: () => import('./ProjectPage.tsx') },
  ],
  adds: [{ label: 'Projeto', path: '/projetos?novo=project' }],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
}
