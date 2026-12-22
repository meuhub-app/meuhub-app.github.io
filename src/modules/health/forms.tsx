import { dayOf } from '../../shared/dates.ts'
import type { Forms } from '../../shared/Dialogs.tsx'
import { RowsEditor } from '../../shared/RowsEditor.tsx'
import { TimesField } from './TimesField.tsx'

export const qualities = { 1: 'Péssima', 2: 'Ruim', 3: 'Normal', 4: 'Boa', 5: 'Ótima' }

export const healthForms: Forms = {
  sleep: {
    create: 'Anotar sono',
    color: 'violet',
    fields: [
      { name: 'day', label: 'Dia em que acordei', type: 'date' },
      { name: 'start', label: 'Dormi às', type: 'time', half: true },
      { name: 'end', label: 'Acordei às', type: 'time', half: true },
      { name: 'quality', label: 'Como foi a noite', type: 'choice', whole: true, options: qualities },
    ],
    start: () => ({ day: dayOf(), start: '23:00', end: '07:00', quality: 3 }),
  },
  exercise: {
    create: 'Atividade física',
    color: 'pink',
    fields: [
      { name: 'type', label: 'O que fiz', type: 'text' },
      { name: 'minutes', label: 'Minutos', type: 'number', whole: true, min: 1, max: 1440, half: true },
      { name: 'day', label: 'Dia', type: 'date', half: true },
      { name: 'notes', label: 'Anotações', type: 'long', optional: true },
    ],
    start: () => ({ day: dayOf(), type: '', minutes: 30, notes: '' }),
  },
  appointment: {
    create: 'Nova consulta',
    color: 'cyan',
    fields: [
      { name: 'title', label: 'Consulta', type: 'text' },
      { name: 'day', label: 'Dia', type: 'date', half: true },
      { name: 'time', label: 'Hora', type: 'time', optional: true, half: true },
      { name: 'place', label: 'Lugar', type: 'text', optional: true },
      { name: 'notes', label: 'Anotações', type: 'long', optional: true, hint: 'O que perguntar, o que levar.' },
    ],
    start: () => ({ title: '', day: dayOf(), time: null, place: '', notes: '' }),
  },
  medicine: {
    create: 'Novo remédio',
    color: 'coral',
    fields: [
      { name: 'name', label: 'Remédio', type: 'text' },
      { name: 'dose', label: 'Quanto', type: 'text', optional: true, hint: 'Como está na receita.' },
      { name: 'times', label: 'Horários', type: 'custom', render: (value, change) => <TimesField times={value} onChange={change} /> },
      { name: 'notes', label: 'Anotações', type: 'long', optional: true },
      { name: 'active', label: 'Estou tomando', type: 'check' },
    ],
    start: () => ({ name: '', dose: '', times: ['08:00'], notes: '', active: true }),
    prepare: (values) => ({ ...values, times: [...new Set(values.times)].toSorted() }),
  },
  routine: {
    create: 'Nova rotina',
    color: 'amber',
    fields: [
      { name: 'name', label: 'Rotina', type: 'text' },
      { name: 'period', label: 'Quando', type: 'choice', options: { morning: 'De manhã', night: 'De noite', other: 'Outra hora' } },
      {
        name: 'steps',
        label: 'Passos',
        type: 'custom',
        render: (value, change) => <RowsEditor label="Passos" noun="passo" columns={[{ name: 'title', label: 'Passo', required: true }]} value={value} blank={{ title: '', done: false }} onChange={change} />,
      },
    ],
    start: () => ({ name: '', period: 'morning', steps: [] }),
    problem: ({ steps }) => steps.length === 0 && 'Adicione pelo menos um passo.',
  },
}
