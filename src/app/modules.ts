import { tasksModule } from '../modules/tasks/index.ts'
import { agendaModule } from '../modules/agenda/index.ts'
import { habitsModule } from '../modules/habits/index.ts'
import { healthModule } from '../modules/health/index.ts'
import { notesModule } from '../modules/notes/index.ts'
import { petsModule } from '../modules/pets/index.ts'
import { schoolModule } from '../modules/school/index.ts'
import { studyModule } from '../modules/study/index.ts'
import { toolsModule } from '../modules/tools/index.ts'
import type { AppModule } from '../shared/module.ts'

// Módulo novo = uma linha aqui. O botão "+" abre o primeiro.
export const modules: [AppModule, ...AppModule[]] = [tasksModule, agendaModule, schoolModule, studyModule, habitsModule, notesModule, healthModule, petsModule, toolsModule]
