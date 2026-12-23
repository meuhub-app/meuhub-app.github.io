import { Wrench } from '../../shared/icons.tsx'
import type { AppModule } from '../../shared/module.ts'

export const toolsModule: AppModule = {
  id: 'tools',
  name: 'Ferramentas',
  about: 'Contas, sorteios e arquivos',
  icon: Wrench,
  color: 'blue',
  art: 'tools',
  path: '/ferramentas',
  routes: [
    { path: '/ferramentas', lazy: () => import('./ToolsPage.tsx') },
    { path: '/ferramentas/:id', lazy: () => import('./ToolPage.tsx') },
  ],
}
