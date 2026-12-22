import { useStoredList } from '../shared/preference.ts'
import { modules } from './modules.ts'

export const MODULES_OFF = 'modules-off'

/** Os módulos ligados. Tarefas é a base do app e não desliga. */
export function useModules() {
  const off = useStoredList(MODULES_OFF)
  return modules.filter(({ id }, i) => i === 0 || !off.includes(id))
}
