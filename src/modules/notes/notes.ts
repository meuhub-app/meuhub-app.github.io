import { createItem, eraseItem, listItems, putItem, updateItem, type Item } from '../../shared/db/items.ts'
import { db } from '../../shared/db/db.ts'
import { derivedId } from '../../shared/ids.ts'
import { plain } from '../../shared/text.ts'
import { templates, type TemplateId } from './templates.ts'

export type Note = Item<'note'>
const link = /\[\[([^[\]\n]+)\]\]/g

/** O nome de uma nota dentro de `[[ ]]`: sem colchetes, que quebrariam o link. */
export function linkName(title: string) {
  return title.replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim()
}
const same = (a: string, b: string) => plain(linkName(a)) === plain(linkName(b))

export function replaceLinks(content: string, from: string, to: string) {
  return content.replace(link, (all, name: string) => (same(name, from) ? `[[${linkName(to)}]]` : all))
}

/** Quem aponta para a nota com este título. */
export function backlinks(notes: Note[], title: string) {
  return linkName(title) ? notes.filter(({ content }) => [...content.matchAll(link)].some(([, name]) => same(name, title))) : []
}

export function findNote(notes: Note[], title: string) {
  return notes.find((note) => same(note.title, title))
}

/** A nota mudou de nome: os links das outras notas acompanham. Se outra nota ainda tem o nome antigo, os links são dela. */
export async function renameLinks(from: string, to: string) {
  if (!linkName(from) || !linkName(to) || linkName(from) === linkName(to)) return
  const notes = await listItems('note')
  if (!same(from, to) && findNote(notes, from)) return
  for (const note of backlinks(notes, from)) await updateItem<'note'>(note.id, { content: replaceLinks(note.content, from, to) })
}

export function createNote(values: Partial<Pick<Note, 'title' | 'content'>> & { template?: TemplateId; folder?: string | null }) {
  const { title = '', content, template, folder = null } = values
  return createItem('note', { title, content: content ?? (template ? templates[template].content : ''), day: null }, { parentId: folder })
}

/** O diário tem uma página por dia, com o mesmo id em qualquer aparelho. */
export async function openDiary(day: string) {
  const id = await derivedId(`diary ${day}`)
  const old = await db.items.get(id)
  // Se a página do dia estava na lixeira, volta com o que tinha.
  if (!old || old.deletedAt) await putItem(id, 'note', { title: '', content: '', ...(old as Note | undefined), day })
  return id
}

export const isBlank = (note: Note) => !note.title.trim() && !note.content.trim()

/** Nota aberta e deixada em branco não vira lixo na lista. Espera um pouco: ela pode estar aberta em outra janela. */
export async function clearBlankNotes(now = Date.now()) {
  const files = await listItems('file')
  for (const note of await listItems('note')) {
    const old = now - Date.parse(note.updatedAt) > 10 * 60_000
    if (old && isBlank(note) && !note.favorite && note.tags.length === 0 && !files.some(({ parentId }) => parentId === note.id)) await eraseItem(note.id)
  }
}

/** Páginas do diário no mesmo dia e mês, em outros anos. */
export function onThisDay(notes: Note[], day: string) {
  return notes
    .filter((note) => note.day && note.day !== day && note.day.slice(5) === day.slice(5) && !isBlank(note))
    .toSorted((a, b) => (a.day! < b.day! ? 1 : -1))
}
