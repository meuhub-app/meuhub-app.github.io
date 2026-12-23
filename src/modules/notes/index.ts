import { NotebookPen } from '../../shared/icons.tsx'
import { lazy } from 'react'
import type { AppModule } from '../../shared/module.ts'

export const notesModule: AppModule = {
  id: 'notes',
  name: 'Notas',
  about: 'Aulas, ideias e diário',
  icon: NotebookPen,
  color: 'violet',
  art: 'notes',
  path: '/notas',
  routes: [
    { path: '/notas', lazy: () => import('./NotesPage.tsx') },
    { path: '/notas/nova', lazy: () => import('./NewNotePage.tsx') },
    { path: '/notas/:id', lazy: () => import('./NotePage.tsx') },
  ],
  adds: [
    {
      label: 'Nota',
      path: '/notas/nova',
      understand: (text) => {
        const title = text.match(/^\s*(?:nota|anotar|anota[çc][ãa]o)\s*:\s*(\S.*)$/i)?.[1]
        return title ? { title: title.trim() } : null
      },
    },
  ],
  HomeCard: lazy(() => import('./HomeCard.tsx')),
}
