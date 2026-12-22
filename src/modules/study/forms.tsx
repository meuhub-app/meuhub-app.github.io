import { dayOf } from '../../shared/dates.ts'
import type { Forms } from '../../shared/Dialogs.tsx'
import { AnswerField, AreasField, ScoresField } from './FormFields.tsx'
import { newMemory } from './srs.ts'
import { enemAreas, enemCriteria, fitScores } from './study.ts'

const subject = { name: 'parentId', label: 'Matéria', type: 'parent', kind: 'subject', optional: true } as const

export const studyForms: Forms = {
  deck: {
    create: 'Novo baralho',
    fields: [{ name: 'name', label: 'Baralho', type: 'text' }, { name: 'color', label: 'Cor', type: 'color' }, subject],
    start: () => ({ name: '', color: 'cyan' }),
  },
  card: {
    create: 'Novo cartão',
    fields: [
      { name: 'front', label: 'Frente (a pergunta)', type: 'long' },
      { name: 'back', label: 'Verso (a resposta)', type: 'long' },
      { name: 'parentId', label: 'Baralho', type: 'parent', kind: 'deck' },
    ],
    start: () => ({ front: '', back: '', ...newMemory(dayOf()) }),
  },
  session: {
    create: 'Registrar estudo',
    color: 'cyan',
    fields: [
      { name: 'minutes', label: 'Minutos', type: 'number', whole: true, min: 1, max: 1440 },
      { name: 'day', label: 'Dia', type: 'date', half: true },
      { name: 'type', label: 'Tipo', type: 'choice', options: { focus: 'Foco', review: 'Revisão', other: 'Outro' }, half: true },
      subject,
    ],
    start: () => ({ day: dayOf(), start: new Date().toISOString(), minutes: 30, type: 'focus' }),
  },
  quiz: {
    create: 'Novo quiz',
    fields: [{ name: 'name', label: 'Quiz', type: 'text' }, subject],
    start: () => ({ name: '' }),
  },
  question: {
    create: 'Nova pergunta',
    color: 'cyan',
    fields: [
      { name: 'prompt', label: 'Pergunta', type: 'long' },
      { name: 'options', label: 'Alternativas', type: 'lines', hint: 'Uma por linha, sem a letra na frente.' },
      { name: 'answer', label: 'Resposta certa', type: 'custom', render: (value, change, { options }) => <AnswerField options={options} value={value} onChange={change} /> },
      { name: 'explanation', label: 'Por que esta é a certa', type: 'long', optional: true },
    ],
    start: () => ({ prompt: '', options: [], answer: 0, explanation: '' }),
    problem: ({ options, answer }) => (options.length < 2 ? 'Escreva pelo menos duas alternativas.' : answer >= options.length && 'Escolha a resposta certa de novo: a lista mudou.'),
  },
  mistake: {
    create: 'Erro para rever',
    fields: [
      { name: 'prompt', label: 'O que errei', type: 'long' },
      { name: 'answer', label: 'O certo', type: 'long', optional: true },
      { name: 'why', label: 'Por que errei', type: 'long', optional: true },
      subject,
      { name: 'reviewed', label: 'Já revi', type: 'check' },
    ],
    start: () => ({ prompt: '', answer: '', why: '', reviewed: false }),
  },
  essay: {
    create: 'Nova redação',
    color: 'violet',
    fields: [
      { name: 'theme', label: 'Tema', type: 'text' },
      { name: 'text', label: 'Texto', type: 'long', optional: true },
      { name: 'day', label: 'Data', type: 'date', half: true },
      { name: 'criteria', label: 'Correção', type: 'choice', options: { enem: 'ENEM (5 critérios)', single: 'Uma nota só' }, half: true },
      { name: 'scores', label: 'Notas', type: 'custom', render: (value, change, { criteria }) => <ScoresField key={criteria} criteria={criteria} scores={value} onChange={change} /> },
    ],
    start: () => ({ theme: '', text: '', day: dayOf(), criteria: 'enem', scores: enemCriteria.map(() => null) }),
    prepare: (values) => ({ ...values, scores: fitScores(values.criteria, values.scores) }),
  },
  mock: {
    create: 'Novo simulado',
    color: 'cyan',
    fields: [
      { name: 'title', label: 'Simulado', type: 'text' },
      { name: 'day', label: 'Data', type: 'date' },
      { name: 'areas', label: 'Acertos', type: 'custom', render: (value, change) => <AreasField areas={value} onChange={change} /> },
    ],
    start: () => ({ title: '', day: dayOf(), areas: [] }),
    problem: ({ areas }) => areas.length === 0 && 'Escreva os acertos e o total de pelo menos uma área.',
  },
  topic: {
    create: 'Novo conteúdo',
    fields: [
      { name: 'title', label: 'Conteúdo', type: 'text' },
      { name: 'area', label: 'Área', type: 'choice', options: Object.fromEntries(enemAreas.map((area) => [area, area])) },
      { name: 'done', label: 'Já estudei', type: 'check' },
    ],
    start: () => ({ title: '', area: enemAreas[0], done: false }),
  },
}
