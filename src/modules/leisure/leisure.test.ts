import { expect, test } from 'vitest'
import { advance, candidates, genresOf, pick, progressText, type Media } from './leisure.ts'

const media = (id: string, changes: Partial<Media>) => ({ id, title: id, type: 'movie', status: 'want', genre: '', progress: 0, total: null, ...changes }) as Media
const list = [media('filme', { genre: 'Ação, Comédia' }), media('serie', { type: 'series', status: 'doing', genre: 'comedia' }), media('livro', { type: 'book' }), media('visto', { status: 'done' })]

test('mais um episódio, e o último conclui', () => {
  expect(advance({ progress: 3, total: null })).toEqual({ progress: 4, status: 'doing' })
  expect(advance({ progress: 11, total: 12 })).toEqual({ progress: 12, status: 'done' })
})

test('o que assistir hoje, com filtros', () => {
  const ids = (type: 'watch' | 'book', genre = '', fresh = false) => candidates(list, { type, genre, fresh }).map(({ id }) => id)
  expect(ids('watch')).toEqual(['filme', 'serie'])
  expect(ids('watch', 'Comédia')).toEqual(['filme', 'serie'])
  expect(ids('watch', '', true)).toEqual(['filme'])
  expect(ids('book')).toEqual(['livro'])
  expect(genresOf(list)).toEqual(['Ação', 'comedia'])
})

test('o sorteio não repete o último, e aceita lista vazia', () => {
  expect(pick(list.slice(0, 2), 'filme', () => 0)?.id).toBe('serie')
  expect(pick(list.slice(0, 1), 'filme', () => 0.99)?.id).toBe('filme')
  expect(pick([], undefined)).toBeUndefined()
})

test('progresso por extenso', () => {
  const text = (type: Media['type'], progress: number, total: number | null = null) => progressText({ type, progress, total })
  expect([text('series', 3, 12), text('anime', 4), text('book', 40), text('game', 1), text('game', 5), text('book', 0), text('movie', 1)]).toEqual(['3 de 12 episódios', 'episódio 4', 'página 40', '1 hora', '5 horas', '', ''])
})
