import type { Icon as IconType } from './icons.tsx'
import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import type { Color } from './colors.ts'

/** O que cada módulo informa ao app. A lista fica em src/app/modules.ts. */
export interface AppModule {
  id: string
  name: string
  /** Para que serve, em poucas palavras. */
  about: string
  icon: IconType
  color: Color
  /** Ilustração de src/shared/art. */
  art: string
  /** Tela principal, usada no menu. */
  path: string
  /** Use `lazy` nas telas, para carregarem só quando abertas. */
  routes: RouteObject[]
  /** Telas que ocupam tudo, sem o menu. */
  fullScreenRoutes?: RouteObject[]
  /** O que dá para criar neste módulo pelo botão "+". */
  adds?: AddOption[]
  /** Partes do módulo na tela Início. Use `lazy`. */
  Home?: ComponentType
  /** Botão ao lado da data. */
  HomeAction?: ComponentType
  /** Fica na paisagem do Início. */
  HomeScene?: ComponentType
  /** Cartão que a pessoa pode esconder, aumentar e mudar de lugar. */
  HomeCard?: ComponentType
  /** O que o módulo mostra no calendário, entre dois dias. */
  calendar?: () => Promise<{ calendar: (from: string, to: string) => Promise<CalendarItem[]> }>
  /** O que avisa na hora, mas não aparece no calendário (remédios). */
  reminders?: () => Promise<{ reminders: (day: string) => Promise<Reminder[]> }>
}

export interface Reminder {
  id: string
  time: string
  title: string
  label: string
  to: string
  /** Quantos minutos antes e depois da hora o aviso vale. */
  before: number
  after: number
}

export interface AddOption {
  label: string
  path: string
  /** Se a frase digitada em Adicionar é deste tipo, os campos que o app entendeu. A pessoa confere antes de salvar. */
  understand?: (text: string, today: string) => Understood | Promise<Understood>
}
type Understood = Record<string, unknown> | null

export interface CalendarItem {
  id: string
  day: string
  time: string | null
  end?: string | null
  title: string
  /** "Aula", "Prova", "Tarefa"... */
  label: string
  color: Color
  to: string
  done?: boolean
  /** Não vira aviso: as aulas, que são muitas por dia. */
  silent?: boolean
  /** Muda o dia (e a hora, se vier uma). Devolve como desfazer. Sem ela, o item não pode ser arrastado. */
  move?: (day: string, time?: string) => Promise<() => Promise<unknown>>
}
