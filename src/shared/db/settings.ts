import { useLiveQuery } from 'dexie-react-hooks'
import { derivedId } from '../ids.ts'
import { db, type Item } from './db.ts'
import { putItem } from './items.ts'

type Values = Item<'settings'>['values']

export async function readSettings<T extends Values>(key: string, defaults: T): Promise<T> {
  const item = (await db.items.where('kind').equals('settings').toArray()).find((found) => found.kind === 'settings' && found.key === key)
  return { ...defaults, ...(item as Item<'settings'> | undefined)?.values } as T
}

/** Ajustes de um módulo. Entram no backup, ao contrário dos ajustes de aparência. */
export function useSettings<T extends Values>(key: string, defaults: T) {
  return useLiveQuery(() => readSettings(key, defaults), [key])
}

export async function saveSettings<T extends Values>(key: string, defaults: T, changes: Partial<T>) {
  const values = { ...(await readSettings(key, defaults)), ...changes } as Values
  await putItem(await derivedId(`settings ${key}`), 'settings', { key, values })
}
