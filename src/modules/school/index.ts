import { GraduationCap } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const schoolModule: AppModule = {
  id: 'school',
  name: 'Escola',
  about: 'Matérias, notas e faltas',
  icon: GraduationCap,
  color: 'amber',
  art: 'school',
  path: '/escola',
  routes: [
    { path: '/escola', lazy: () => import('./SchoolPage.tsx') },
    { path: '/escola/:id', lazy: () => import('./SubjectPage.tsx') },
  ],
  adds: [
    {
      label: 'Prova ou trabalho',
      path: '/escola?aba=provas&novo=assessment',
      understand: async (text, today) => (/^\s*(prova|teste|trabalho)\b/i.test(text) ? (await import('./school.ts')).understandAssessment(text, today) : null),
    },
  ],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
  calendar: () => import('./school.ts'),
}
