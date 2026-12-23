import { HeartPulse } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const healthModule: AppModule = {
  id: 'health',
  name: 'Saúde',
  about: 'Água, sono e rotinas',
  icon: HeartPulse,
  color: 'cyan',
  art: 'health',
  path: '/saude',
  routes: [{ path: '/saude', lazy: () => import('./HealthPage.tsx') }],
  adds: [
    { label: 'Consulta', path: '/saude?aba=cuidados&novo=appointment' },
    { label: 'Atividade física', path: '/saude?aba=movimento&novo=exercise' },
  ],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
  calendar: () => import('./health.ts'),
  reminders: () => import('./health.ts'),
}
