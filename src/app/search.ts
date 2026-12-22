import { db, type BaseRecord, type Item, type Task } from '../shared/db/db.ts'
import { kinds } from '../shared/db/kinds.ts'
import { plain } from '../shared/text.ts'

export interface Found {
  id: string
  /** Módulo do item, para agrupar. */
  module: string
  label: string
  title: string
  path: string
  tags: string[]
  favorite: boolean
  /** Tudo em que a busca procura, já sem acentos. */
  words: string
}

/** O que dá para encontrar: nada da lixeira, nem dos registros internos (marcações de hábito, por exemplo). */
export async function readAll(): Promise<Found[]> {
  const [tasks, items] = await Promise.all([db.tasks, db.items].map((table) => (table as typeof db.tasks).toArray()))
  const active = <T extends BaseRecord>(list: T[]) => list.filter((record) => !record.deletedAt)
  return [
    ...active(tasks as Task[]).map((task) =>
      found(task, { module: 'tasks', label: 'Tarefa', title: task.title, path: `/tarefas?tarefa=${task.id}` }, task.description),
    ),
    ...active(items as unknown as Item[]).flatMap((item) => {
      const info = kinds[item.kind] as { label: string; module?: string; title: (i: Item) => string; path?: (i: Item) => string; text?: (i: Item) => string }
      if (!info.path || !info.module) return []
      return found(item, { module: info.module, label: info.label, title: info.title(item), path: info.path(item) }, info.text?.(item) ?? '')
    }),
  ]
}

function found(record: BaseRecord, shown: Pick<Found, 'module' | 'label' | 'title' | 'path'>, text: string): Found {
  const { id, tags, favorite } = record
  return { id, tags, favorite, ...shown, words: plain([shown.title, text, ...tags.map((tag) => `#${tag}`)].join(' ')) }
}

/** Todas as palavras precisam aparecer, em qualquer ordem. Título que começa com a busca vem primeiro. */
export function search(all: Found[], query: string) {
  const words = plain(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const start = plain(query).trim()
  const rank = ({ title }: Found) => (plain(title).startsWith(start) ? 0 : plain(title).includes(start) ? 1 : 2)
  return all.filter((item) => words.every((word) => item.words.includes(word))).toSorted((a, b) => rank(a) - rank(b))
}

/** As etiquetas em uso, da mais usada para a menos. */
export function countTags(all: Found[]) {
  const counts = new Map<string, { name: string; count: number }>()
  for (const tag of all.flatMap(({ tags }) => tags)) {
    const entry = counts.get(plain(tag)) ?? { name: tag, count: 0 }
    counts.set(plain(tag), { ...entry, count: entry.count + 1 })
  }
  return [...counts.values()].toSorted((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'pt-BR'))
}
