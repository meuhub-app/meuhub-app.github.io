import type { Item } from '../../shared/db/items.ts'

/** A cápsula só mostra o que tem dentro a partir do dia escolhido. */
export const isSealed = ({ openDay }: Pick<Item<'capsule'>, 'openDay'>, today: string) => openDay > today

/** Da lembrança mais nova para a mais antiga, separadas por ano. */
export function byYear<T extends { day: string }>(items: T[]) {
  const years = new Map<string, T[]>()
  for (const item of items.toSorted((a, b) => (a.day < b.day ? 1 : -1))) {
    const year = item.day.slice(0, 4)
    years.set(year, [...(years.get(year) ?? []), item])
  }
  return [...years]
}

/** O lugar em um site de mapas. Só abre quando a pessoa toca: o app não manda nada sozinho. */
export const mapLink = ({ name, country }: Pick<Item<'place'>, 'name' | 'country'>) => `https://www.openstreetmap.org/search?query=${encodeURIComponent([name, country].filter(Boolean).join(', '))}`
