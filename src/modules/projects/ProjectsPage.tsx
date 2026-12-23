import { useLiveQuery } from 'dexie-react-hooks'
import { Gamepad2 } from '../../shared/icons.tsx'
import { Link } from 'react-router'
import { backgrounds } from '../../shared/colors.ts'
import { Dialogs } from '../../shared/Dialogs.tsx'
import { useItems } from '../../shared/db/items.ts'
import { Screen } from '../../shared/Screen.tsx'
import { plural } from '../../shared/text.ts'
import { Empty, Meter, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { listTasks } from '../tasks/public.ts'
import { projectForms } from './forms.tsx'
import { robloxSteps, statuses, type Project } from './projects.ts'

export function Component() {
  const projects = useItems('project')
  const tasks = useLiveQuery(listTasks)
  const { create } = useDialogs()
  if (!projects || !tasks) return null
  const createGame = () => create('project', { ...projectForms.project!.start(), template: 'roblox', steps: robloxSteps() })
  const groups = (Object.keys(statuses) as Project['status'][]).map((status) => ({ status, list: projects.filter((project) => project.status === status) }))
  return (
    <Screen title="Projetos" text={projects.length === 0 ? 'Do plano ao pronto' : plural(groups[0].list.length, 'projeto em andamento', 'projetos em andamento')} cover={{ color: 'pink', art: 'projects' }}>
      {projects.length === 0 ? (
        <Empty title="Comece um projeto" text="Cada um tem quadro de tarefas, etapas, bugs, ideias, código e referências. O de jogo já vem com etapas prontas e um lugar para mecânicas, itens e mapas.">
          <button type="button" onClick={() => create('project')} className="button button-primary">
            Novo projeto
          </button>
          <button type="button" onClick={createGame} className="button">
            <Gamepad2 size={20} aria-hidden />
            Jogo no Roblox
          </button>
        </Empty>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={() => create('project')} className="button button-primary">
              Novo projeto
            </button>
            <button type="button" onClick={createGame} className="button">
              <Gamepad2 size={20} aria-hidden />
              Jogo no Roblox
            </button>
          </div>
          {groups.map(
            ({ status, list }) =>
              list.length > 0 && (
                <Section key={status} title={statuses[status]}>
                  <ul className="grid gap-3 md:grid-cols-2">
                    {list.map((project) => {
                      const open = tasks.filter((task) => task.projectId === project.id && task.status === 'todo').length
                      const steps = project.steps.filter(({ done }) => done).length
                      return (
                        <li key={project.id}>
                          <Link to={`/projetos/${project.id}`} className="card grid h-full content-start gap-3">
                            <span className="flex items-center gap-3">
                              <span aria-hidden className={`size-4 shrink-0 rounded-full ${backgrounds[project.color]}`} />
                              <span className="min-w-0 flex-1 text-lg leading-tight font-bold wrap-anywhere">{project.name}</span>
                              {project.template === 'roblox' && <Gamepad2 size={20} aria-label="Jogo no Roblox" className="shrink-0 text-muted" />}
                            </span>
                            {project.description && <span className="line-clamp-2 text-muted">{project.description}</span>}
                            {project.steps.length > 0 && <Meter value={steps} max={project.steps.length} color={project.color} label={`${steps} de ${project.steps.length} etapas`} />}
                            <span className="flex flex-wrap gap-x-3 text-sm text-muted">
                              {project.steps.length > 0 && (
                                <span>
                                  {steps} de {plural(project.steps.length, 'etapa', 'etapas')}
                                </span>
                              )}
                              <span>{open === 0 ? 'Nenhuma tarefa aberta' : plural(open, 'tarefa aberta', 'tarefas abertas')}</span>
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </Section>
              ),
          )}
        </>
      )}
      <Dialogs forms={projectForms} />
    </Screen>
  )
}
