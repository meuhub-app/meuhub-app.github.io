import { tasksModule } from '../modules/tasks/index.ts'
import { notesModule } from '../modules/notes/index.ts'
import { petsModule } from '../modules/pets/index.ts'
import { toolsModule } from '../modules/tools/index.ts'
import type { AppModule } from '../shared/module.ts'

// Módulo novo = uma linha aqui. O botão "+" abre o primeiro.
export const modules: [AppModule, ...AppModule[]] = [tasksModule, notesModule, petsModule, toolsModule]
