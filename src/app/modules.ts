import { tasksModule } from '../modules/tasks/index.ts'
import type { AppModule } from '../shared/module.ts'

// Módulo novo = uma linha aqui. O botão "+" abre o primeiro.
export const modules: [AppModule, ...AppModule[]] = [tasksModule]
