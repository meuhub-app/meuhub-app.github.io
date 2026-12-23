import { Brain } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const studyModule: AppModule = {
  id: 'study',
  name: 'Estudo',
  about: 'Cartões, foco e simulados',
  icon: Brain,
  color: 'cyan',
  art: 'study',
  path: '/estudo',
  routes: [
    { path: '/estudo', lazy: () => import('./StudyPage.tsx') },
    { path: '/estudo/baralho/:id', lazy: () => import('./DeckPage.tsx') },
    { path: '/estudo/quiz/:id', lazy: () => import('./QuizPage.tsx') },
  ],
  fullScreenRoutes: [
    { path: '/estudo/revisar/:id?', lazy: () => import('./ReviewPage.tsx') },
    { path: '/estudo/quiz/:id/jogar', lazy: () => import('./PlayQuizPage.tsx') },
  ],
  adds: [
    { label: 'Cartão de estudo', path: '/estudo?aba=baralhos&novo=card' },
    { label: 'Erro para rever', path: '/estudo?aba=erros&novo=mistake' },
  ],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
}
