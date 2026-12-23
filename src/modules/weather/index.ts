import { CloudSun } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const weatherModule: AppModule = {
  id: 'weather',
  name: 'Clima',
  about: 'Hoje e os próximos dias',
  icon: CloudSun,
  color: 'blue',
  art: 'weather',
  path: '/clima',
  routes: [{ path: '/clima', lazy: () => import('./WeatherPage.tsx') }],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
}
