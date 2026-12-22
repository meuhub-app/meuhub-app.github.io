import { Archive, SlidersHorizontal, Trash2 } from 'lucide-react'

/** Telas que não são de um módulo: ficam no fim do menu lateral e em Mais. */
export const appLinks = [
  { to: '/lixeira', label: 'Lixeira', icon: Trash2, color: 'bg-pink' },
  { to: '/backup', label: 'Backup', icon: Archive, color: 'bg-cyan' },
  { to: '/configuracoes', label: 'Configurações', icon: SlidersHorizontal, color: 'bg-amber' },
]
