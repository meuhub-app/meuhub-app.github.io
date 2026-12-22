import { tasksModule } from '../modules/tasks/index.ts'
import type { AppModule } from '../shared/module.ts'

// Módulo novo = uma linha aqui. O primeiro é a tela inicial.
export const modules: [AppModule, ...AppModule[]] = [tasksModule]
