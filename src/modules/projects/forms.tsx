import type { Forms } from '../../shared/Dialogs.tsx'
import { RowsEditor } from '../../shared/RowsEditor.tsx'
import { itemTypes, severities, statuses, bugStatuses, usualColumns } from './projects.ts'

export const projectForms: Forms = {
  project: {
    create: 'Novo projeto',
    fields: [
      { name: 'name', label: 'Projeto', type: 'text' },
      { name: 'color', label: 'Cor', type: 'color' },
      { name: 'status', label: 'Situação', type: 'choice', options: statuses, half: true },
      { name: 'template', label: 'Tipo', type: 'choice', options: { none: 'Projeto comum', roblox: 'Jogo no Roblox' }, half: true },
      { name: 'description', label: 'Descrição', type: 'long', optional: true },
      {
        name: 'columns',
        label: 'Colunas do quadro',
        type: 'custom',
        render: (value, change) => (
          <div>
            <RowsEditor label="Colunas do quadro" noun="coluna" columns={[{ name: 'name', label: 'Nome', required: true }]} value={value} blank={{ name: '' }} onChange={change} />
            <p className="mt-1 text-sm text-muted">A última é a das tarefas concluídas.</p>
          </div>
        ),
      },
    ],
    start: () => ({ name: '', description: '', color: 'pink', status: 'active', template: 'none', columns: usualColumns(), steps: [], changes: [], links: [], palette: [] }),
    problem: ({ columns }) => columns.length < 2 && 'O quadro precisa de pelo menos duas colunas.',
  },
  bug: {
    create: 'Novo bug',
    color: 'coral',
    fields: [
      { name: 'title', label: 'O que deu errado', type: 'text' },
      { name: 'steps', label: 'Passos para repetir', type: 'long', optional: true, hint: 'O que fazer para o erro acontecer de novo.' },
      { name: 'severity', label: 'Gravidade', type: 'choice', options: severities, half: true },
      { name: 'status', label: 'Situação', type: 'choice', options: bugStatuses, half: true },
    ],
    start: () => ({ title: '', steps: '', severity: 'medium', status: 'open' }),
  },
  idea: {
    create: 'Nova ideia',
    color: 'amber',
    fields: [
      { name: 'title', label: 'Ideia', type: 'text' },
      { name: 'text', label: 'Detalhes', type: 'long', optional: true },
    ],
    start: () => ({ title: '', text: '' }),
  },
  snippet: {
    create: 'Trecho de código',
    color: 'cyan',
    fields: [
      { name: 'title', label: 'Para que serve', type: 'text' },
      { name: 'language', label: 'Linguagem', type: 'text', optional: true, suggest: ['Luau', 'JavaScript', 'TypeScript', 'Python', 'HTML', 'CSS', 'C#', 'SQL'] },
      { name: 'code', label: 'Código', type: 'code' },
    ],
    start: () => ({ title: '', language: 'Luau', code: '' }),
  },
  gameItem: {
    create: 'Parte do jogo',
    color: 'violet',
    fields: [
      { name: 'name', label: 'Nome', type: 'text' },
      { name: 'type', label: 'O que é', type: 'choice', options: itemTypes, half: true },
      { name: 'robux', label: 'Preço em Robux', type: 'number', whole: true, optional: true, half: true },
      { name: 'description', label: 'Como funciona', type: 'long', optional: true },
    ],
    start: () => ({ name: '', type: 'mechanic', robux: null, description: '' }),
  },
}
