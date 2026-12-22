import { updateItem } from '../../shared/db/items.ts'
import { Parts } from '../../shared/Parts.tsx'
import { RowsEditor } from '../../shared/RowsEditor.tsx'
import { Meter, Section } from '../../shared/ui.tsx'
import { useSave } from '../../shared/useSave.ts'
import type { Project } from './projects.ts'

export function StepsTab({ project, today }: { project: Project; today: string }) {
  const [save, error] = useSave()
  const change = (changes: Partial<Project>) => save(updateItem<'project'>(project.id, changes))
  const done = project.steps.filter((step) => step.done).length
  return (
    <>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      <Section title={project.steps.length > 0 ? `${done} de ${project.steps.length} etapas` : 'Etapas'}>
        <div className="card grid gap-4">
          {project.steps.length > 0 && <Meter value={done} max={project.steps.length} color={done === project.steps.length ? 'done' : project.color} label={`${done} de ${project.steps.length} etapas`} />}
          <Parts label="Etapas" noun="etapa" initial={project.steps} onChange={(steps) => change({ steps: steps.filter(({ title }) => title.trim()) })} />
        </div>
      </Section>
      <Section title="O que mudou em cada versão">
        <div className="card">
          <RowsEditor
            label="Versões"
            noun="versão"
            columns={[
              { name: 'version', label: 'Versão', required: true },
              { name: 'day', label: 'Dia', type: 'date', required: true },
              { name: 'text', label: 'O que mudou' },
            ]}
            value={project.changes}
            blank={{ version: '', day: today, text: '' }}
            onChange={(changes) => change({ changes })}
          />
        </div>
      </Section>
    </>
  )
}
