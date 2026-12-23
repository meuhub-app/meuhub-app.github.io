import { NotebookPen } from '../../shared/icons.tsx'
import { useItems } from '../../shared/db/items.ts'
import { useToday } from '../../shared/dates.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { excerpt } from '../../shared/markdown.ts'
import { isBlank } from './notes.ts'

export default function NotesCard() {
  const today = useToday()
  const notes = useItems('note')?.filter((note) => !isBlank(note))
  const last = notes?.filter(({ day }) => !day).toSorted((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0]
  return (
    <HomeCard to={last ? `/notas/${last.id}` : '/notas'} title="Notas" icon={NotebookPen} color="violet" value={last ? last.title || excerpt(last.content, 40) : 'Sua primeira nota'}>
      {notes?.some(({ day }) => day === today) ? 'Diário de hoje escrito' : 'Diário de hoje em branco'}
    </HomeCard>
  )
}
