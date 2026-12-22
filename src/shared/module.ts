import type { LucideIcon } from 'lucide-react'
import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'

/** O que cada módulo informa ao app. A lista fica em src/app/modules.ts. */
export interface AppModule {
  id: string
  name: string
  icon: LucideIcon
  /** Tela principal, usada no menu. */
  path: string
  /** Use `lazy` nas telas, para carregarem só quando abertas. */
  routes: RouteObject[]
  /** Telas que ocupam tudo, sem o menu. */
  fullScreenRoutes?: RouteObject[]
  /** O que o botão "+" abre. */
  add: { label: string; path: string }
  /** Parte do módulo na tela Início e o botão dele ao lado da data. Use `lazy`. */
  Home?: ComponentType
  HomeAction?: ComponentType
}
