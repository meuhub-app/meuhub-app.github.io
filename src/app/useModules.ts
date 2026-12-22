import { useStoredList } from '../shared/preference.ts'
import { inOrder } from './homeCards.ts'
import { modules } from './modules.ts'

export const MODULES_OFF = 'modules-off'
export const MODULES_ORDER = 'modules-order'

/** Todos, na ordem que a pessoa escolheu. Tarefas é a base do app: vem primeiro e não desliga. */
export function useOrderedModules() {
  const [main, ...others] = modules
  return [main, ...inOrder(others, useStoredList(MODULES_ORDER))]
}

/** Os módulos ligados. */
export function useModules() {
  const off = useStoredList(MODULES_OFF)
  return useOrderedModules().filter(({ id }, i) => i === 0 || !off.includes(id))
}
