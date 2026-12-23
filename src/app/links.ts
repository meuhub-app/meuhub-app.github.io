import { Archive, Search, SlidersHorizontal, Trash2 } from '../shared/icons.tsx'

/** Telas que não são de um módulo: ficam no fim do menu lateral e em Mais. */
export const appLinks = [
  { to: '/busca', label: 'Busca', icon: Search },
  { to: '/lixeira', label: 'Lixeira', icon: Trash2 },
  { to: '/backup', label: 'Backup', icon: Archive },
  { to: '/configuracoes', label: 'Configurações', icon: SlidersHorizontal },
]
