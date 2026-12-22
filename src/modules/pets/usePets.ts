import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { db } from '../../shared/db/db.ts'
import { createItem, listItems, updateItem } from '../../shared/db/items.ts'
import { foodOf, type Species } from './rules.ts'

/** Os pets com o que cada um já comeu. O ativo é o que ainda não tem data de fim. */
export function usePets() {
  const pets = useLiveQuery(async () => {
    const found = await listItems('pet')
    if (found.length === 0) return []
    const done = await db.tasks.filter((task) => task.status === 'done').toArray()
    return found.map((pet) => ({ ...pet, food: foodOf(pet, done) }))
  })

  useEffect(() => {
    // Guarda o recorde: a limpeza da lixeira apaga tarefas antigas, e o pet não pode encolher.
    for (const { id, food, peak } of pets ?? []) if (food > peak) updateItem<'pet'>(id, { peak: food }).catch(console.warn)
  }, [pets])

  return pets
}

export async function adopt(name: string, species: Species) {
  const now = new Date().toISOString()
  for (const pet of await listItems('pet')) if (!pet.until) await updateItem<'pet'>(pet.id, { until: now })
  await createItem('pet', { name: name.trim(), species, since: now, until: null, peak: 0 })
}
