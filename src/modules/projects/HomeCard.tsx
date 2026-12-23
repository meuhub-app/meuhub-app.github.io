import { useLiveQuery } from 'dexie-react-hooks'
import { FolderKanban } from '../../shared/icons.tsx'
import { db } from '../../shared/db/db.ts'
import { useItems } from '../../shared/db/items.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { plural } from '../../shared/text.ts'

export default function ProjectsCard() {
  const project = (useItems('project') ?? []).filter(({ status }) => status === 'active').toSorted((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0]
  const id = project?.id
  const open = useLiveQuery(async () => (id ? db.tasks.where('projectId').equals(id).filter(({ status, deletedAt }) => status === 'todo' && !deletedAt).count() : 0), [id])
  return (
    <HomeCard to={project ? `/projetos/${project.id}` : '/projetos'} title="Projetos" icon={FolderKanban} color="pink" value={project?.name ?? 'Comece um projeto'}>
      {open ? plural(open, 'tarefa aberta', 'tarefas abertas') : project && project.steps.length > 0 && `${project.steps.filter(({ done }) => done).length} de ${project.steps.length} etapas`}
    </HomeCard>
  )
}
