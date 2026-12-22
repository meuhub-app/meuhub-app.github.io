import type { Task } from '../../shared/db/db.ts'
import type { Item } from '../../shared/db/items.ts'

export const speciesNames = { cat: 'Gato', dog: 'Cachorro', capybara: 'Capivara', dragon: 'Dragão' }
export type Species = keyof typeof speciesNames

/** Tarefas concluídas para chegar a cada fase. */
export const stages = [
  { name: 'Filhote', from: 0 },
  { name: 'Jovem', from: 10 },
  { name: 'Adulto', from: 40 },
]
export const ADULT = stages.length - 1

export function stageOf(food: number) {
  return stages.findLastIndex(({ from }) => food >= from)
}

/** Quanto falta para a próxima fase. Nulo se já é adulto. */
export function toGrow(food: number) {
  const next = stages[stageOf(food) + 1]
  return next ? next.from - food : null
}

/** Cada tarefa concluída desde a adoção alimenta o pet. Ele nunca encolhe: vale o maior número que já teve. */
export function foodOf(pet: Pick<Item<'pet'>, 'since' | 'until' | 'peak'>, tasks: Pick<Task, 'completedAt'>[]) {
  const eaten = tasks.filter(({ completedAt }) => completedAt && completedAt >= pet.since && (!pet.until || completedAt < pet.until))
  return Math.max(pet.peak, eaten.length)
}
