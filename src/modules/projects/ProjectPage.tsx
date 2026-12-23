import { Pencil } from '../../shared/icons.tsx'
import { Link, useParams } from 'react-router'
import { useToday } from '../../shared/dates.ts'
import { Dialogs } from '../../shared/Dialogs.tsx'
import { useItem } from '../../shared/db/items.ts'
import { Screen } from '../../shared/Screen.tsx'
import { Empty } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useTab } from '../../shared/useTab.tsx'
import { Board } from './Board.tsx'
import { projectForms } from './forms.tsx'
import { BugsTab, CodeTab, GameTab, IdeasTab } from './ItemTabs.tsx'
import { ReferencesTab } from './ReferencesTab.tsx'
import { statuses } from './projects.ts'
import { StepsTab } from './StepsTab.tsx'

const tabs = { quadro: 'Quadro', etapas: 'Etapas', bugs: 'Bugs', ideias: 'Ideias', codigo: 'Código', referencias: 'Referências' }
const gameTabs = { quadro: 'Quadro', jogo: 'Jogo', etapas: 'Etapas', bugs: 'Bugs', ideias: 'Ideias', codigo: 'Código', referencias: 'Referências' }

export function Component() {
  const { id = '' } = useParams()
  const project = useItem('project', id)
  const today = useToday()
  const { open } = useDialogs()
  const [tab, nav] = useTab<keyof typeof gameTabs>(project?.template === 'roblox' ? gameTabs : (tabs as typeof gameTabs))
  if (project === null) {
    return (
      <div className="screen pt-10">
        <Empty title="Este projeto não está aqui" text="Ele pode estar na lixeira.">
          <Link to="/projetos" className="button button-primary">
            Ver os projetos
          </Link>
          <Link to="/lixeira" className="button">
            Abrir a lixeira
          </Link>
        </Empty>
      </div>
    )
  }
  if (!project) return null
  return (
    <Screen
      title={project.name}
      text={project.description || statuses[project.status]}
      wide
      back={{ to: '/projetos', label: 'Projetos' }}
      cover={{ color: project.color, art: 'projects' }}
      action={
        <button type="button" onClick={() => open(project.id)} className="button">
          <Pencil size={18} aria-hidden />
          Editar projeto
        </button>
      }
    >
      {nav}
      {tab === 'quadro' && <Board project={project} today={today} />}
      {tab === 'jogo' && <GameTab project={project} />}
      {tab === 'etapas' && <StepsTab key={project.id} project={project} today={today} />}
      {tab === 'bugs' && <BugsTab project={project} />}
      {tab === 'ideias' && <IdeasTab project={project} />}
      {tab === 'codigo' && <CodeTab project={project} />}
      {tab === 'referencias' && <ReferencesTab key={project.id} project={project} />}
      <Dialogs forms={projectForms} />
    </Screen>
  )
}
