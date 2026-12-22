import type { Item } from '../../shared/db/items.ts'
import { plain, plural } from '../../shared/text.ts'

export type Media = Item<'media'>
export const types = { movie: 'Filme', series: 'Série', anime: 'Anime', book: 'Livro', game: 'Jogo' }
export const statuses = { doing: 'Em andamento', want: 'Quero', done: 'Concluído', stopped: 'Parei' }
/** Como contar o progresso. Filme não tem. */
export const units: Record<Media['type'], [one: string, many: string] | null> = {
  movie: null,
  series: ['episódio', 'episódios'],
  anime: ['episódio', 'episódios'],
  book: ['página', 'páginas'],
  game: ['hora', 'horas'],
}

/** Mais um episódio. No último, o item já fica concluído. */
export function advance({ progress, total }: Pick<Media, 'progress' | 'total'>) {
  return { progress: progress + 1, status: total !== null && progress + 1 >= total ? ('done' as const) : ('doing' as const) }
}

export const genresOf = (list: Media[]) =>
  [...new Map(list.flatMap(({ genre }) => genre.split(',').map((name) => name.trim())).filter(Boolean).map((name) => [plain(name), name])).values()].toSorted((a, b) => a.localeCompare(b, 'pt-BR'))

export interface Filters {
  type: Media['type'] | 'watch'
  genre: string
  /** Só o que ainda não comecei. */
  fresh: boolean
}

/** O que pode ser sorteado: o que quero e, se a pessoa deixar, o que já comecei. */
export function candidates(list: Media[], { type, genre, fresh }: Filters) {
  return list.filter(
    (item) =>
      (item.status === 'want' || (item.status === 'doing' && !fresh)) &&
      (type === 'watch' ? ['movie', 'series', 'anime'].includes(item.type) : item.type === type) &&
      (!genre || item.genre.split(',').some((name) => plain(name.trim()) === plain(genre))),
  )
}

/** Sorteia sem repetir o último, quando há outra opção. */
export function pick(list: Media[], last: string | undefined, random = Math.random) {
  const others = list.length > 1 ? list.filter(({ id }) => id !== last) : list
  return others[Math.floor(random() * others.length)]
}

/** "3 de 12 episódios", "página 40", "5 horas". Vazio se ainda não começou ou se é filme. */
export function progressText({ type, progress, total }: Pick<Media, 'type' | 'progress' | 'total'>) {
  const unit = units[type]
  if (!unit || progress === 0) return ''
  if (total) return `${progress} de ${plural(total, ...unit)}`
  return type === 'game' ? plural(progress, ...unit) : `${unit[0]} ${progress}`
}
