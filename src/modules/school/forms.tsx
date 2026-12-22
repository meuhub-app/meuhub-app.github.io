import { dayOf } from '../../shared/dates.ts'
import type { Forms } from '../../shared/Dialogs.tsx'
import { RowsEditor } from '../../shared/RowsEditor.tsx'
import { termNames } from './format.ts'
import type { SchoolSettings } from './grades.ts'
import { weekdayNames } from './school.ts'

const weekdays = Object.fromEntries(weekdayNames.map((name, i) => [i, name]))

export function schoolForms(settings: SchoolSettings): Forms {
  const { method, max, currentTerm } = settings
  return {
    subject: {
      create: 'Nova matéria',
      fields: [
        { name: 'name', label: 'Matéria', type: 'text' },
        { name: 'color', label: 'Cor', type: 'color' },
        { name: 'teacher', label: 'Professor ou professora', type: 'text', optional: true, half: true },
        { name: 'room', label: 'Sala', type: 'text', optional: true, half: true },
        { name: 'materials', label: 'O que levar', type: 'lines', hint: 'Um por linha: livro, caderno, calculadora...' },
        { name: 'plannedClasses', label: 'Aulas previstas no ano', type: 'number', whole: true, optional: true, hint: 'Em branco, o app calcula pela grade.' },
      ],
      start: () => ({ name: '', color: 'amber', teacher: '', room: '', materials: [], plannedClasses: null }),
    },
    classSlot: {
      create: 'Nova aula',
      fields: [
        { name: 'parentId', label: 'Matéria', type: 'parent', kind: 'subject' },
        { name: 'weekday', label: 'Dia', type: 'choice', whole: true, options: weekdays },
        { name: 'start', label: 'Começa', type: 'time', half: true },
        { name: 'end', label: 'Termina', type: 'time', half: true },
        { name: 'room', label: 'Sala, se for outra', type: 'text', optional: true },
      ],
      start: () => ({ weekday: 1, start: '07:30', end: '08:20', room: '' }),
      problem: ({ start, end }) => end <= start && 'A aula precisa terminar depois de começar.',
    },
    assessment: {
      create: 'Nova prova ou trabalho',
      fields: [
        { name: 'title', label: 'Nome', type: 'text' },
        { name: 'parentId', label: 'Matéria', type: 'parent', kind: 'subject' },
        { name: 'type', label: 'Tipo', type: 'choice', options: { exam: 'Prova', work: 'Trabalho' }, half: true },
        { name: 'term', label: 'Período', type: 'choice', whole: true, options: Object.fromEntries(termNames(settings).map((name, i) => [i + 1, name])), half: true },
        { name: 'day', label: 'Data', type: 'date', half: true },
        { name: 'time', label: 'Hora', type: 'time', optional: true, half: true },
        { name: 'weight', label: method === 'sum' ? 'Vale quantos pontos' : 'Peso', type: 'number', half: true, hint: method === 'simple' ? 'Na média simples, o peso não conta.' : undefined },
        { name: 'grade', label: 'Nota', type: 'number', optional: true, half: true, max: method === 'sum' ? undefined : max, hint: 'Em branco: ainda não saiu.' },
        { name: 'contents', label: 'O que cai', type: 'parts', noun: 'conteúdo' },
        {
          name: 'members',
          label: 'Grupo',
          type: 'custom',
          when: ({ type }) => type === 'work',
          render: (value, change) => (
            <RowsEditor
              label="Grupo"
              noun="integrante"
              columns={[
                { name: 'name', label: 'Nome', required: true },
                { name: 'part', label: 'O que vai fazer' },
              ]}
              value={value}
              blank={{ name: '', part: '' }}
              onChange={change}
            />
          ),
        },
        { name: 'notes', label: 'Anotações', type: 'long', optional: true },
      ],
      start: () => ({ title: '', type: 'exam', day: dayOf(), time: null, weight: 1, grade: null, term: currentTerm, contents: [], members: [], notes: '' }),
      problem: ({ grade, weight }) => method === 'sum' && grade !== null && grade > weight && 'A nota não pode ser maior do que a prova vale.',
    },
    absence: {
      create: 'Registrar falta',
      fields: [
        { name: 'parentId', label: 'Matéria', type: 'parent', kind: 'subject' },
        { name: 'day', label: 'Dia', type: 'date', half: true },
        { name: 'amount', label: 'Quantas aulas', type: 'number', whole: true, min: 1, half: true },
        { name: 'reason', label: 'Motivo', type: 'text', optional: true },
      ],
      start: () => ({ day: dayOf(), amount: 1, reason: '' }),
    },
  }
}
