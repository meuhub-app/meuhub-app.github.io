import { Clapperboard } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const leisureModule: AppModule = {
  id: 'leisure',
  name: 'Lazer',
  about: 'Filmes, séries, livros e jogos',
  icon: Clapperboard,
  color: 'violet',
  art: 'leisure',
  path: '/lazer',
  routes: [{ path: '/lazer', lazy: () => import('./LeisurePage.tsx') }],
  adds: [{ label: 'Filme, série, livro ou jogo', path: '/lazer?novo=media' }],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
}
