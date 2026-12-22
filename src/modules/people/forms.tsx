import { dayOf } from '../../shared/dates.ts'
import type { Forms } from '../../shared/Dialogs.tsx'
import { RowsEditor } from '../../shared/RowsEditor.tsx'

export const peopleForms = (names: string[]): Forms => ({
  person: {
    create: 'Nova pessoa',
    fields: [
      { name: 'name', label: 'Nome', type: 'text' },
      { name: 'birthday', label: 'Aniversário', type: 'date', optional: true },
      { name: 'yearKnown', label: 'Sei o ano em que nasceu', type: 'check', when: ({ birthday }) => Boolean(birthday) },
      { name: 'gifts', label: 'Ideias de presente', type: 'parts', noun: 'ideia' },
      { name: 'notes', label: 'Anotações', type: 'long', optional: true },
    ],
    start: () => ({ name: '', birthday: null, yearKnown: true, gifts: [], notes: '' }),
    problem: ({ birthday, yearKnown }) => yearKnown && birthday !== null && birthday > dayOf() && 'O ano do nascimento está no futuro. Corrija a data ou desmarque “Sei o ano”.',
  },
  loan: {
    create: 'Empréstimo ou combinado',
    color: 'cyan',
    fields: [
      { name: 'what', label: 'O quê', type: 'text' },
      { name: 'direction', label: 'Quem deve', type: 'choice', options: { lent: 'A outra pessoa me deve', borrowed: 'Eu devo' } },
      { name: 'who', label: 'Com quem', type: 'text', suggest: names, half: true },
      { name: 'cents', label: 'Valor', type: 'money', optional: true, half: true },
      { name: 'day', label: 'Desde', type: 'date', half: true },
      { name: 'due', label: 'Devolver até', type: 'date', optional: true, half: true },
      { name: 'returned', label: 'Já resolvido', type: 'check' },
    ],
    start: () => ({ what: '', direction: 'lent', who: '', cents: null, day: dayOf(), due: null, returned: false }),
    problem: ({ day, due }) => due !== null && due < day && 'A devolução está antes do dia do empréstimo.',
  },
  hangout: {
    create: 'Novo rolê',
    color: 'violet',
    fields: [
      { name: 'title', label: 'Rolê', type: 'text' },
      { name: 'day', label: 'Dia', type: 'date', optional: true },
      { name: 'people', label: 'Quem vai, além de você', type: 'lines', optional: true, hint: 'Um nome por linha.' },
      {
        name: 'options',
        label: 'Opções',
        type: 'custom',
        render: (value, change) => (
          <RowsEditor
            label="Opções"
            noun="opção"
            columns={[
              { name: 'name', label: 'O que fazer', required: true },
              { name: 'cents', label: 'Custo total (R$)', type: 'money' },
            ]}
            value={value}
            blank={{ name: '', cents: null, votes: 0 }}
            onChange={change}
          />
        ),
      },
      { name: 'notes', label: 'Anotações', type: 'long', optional: true },
    ],
    start: () => ({ title: '', day: null, people: [], options: [], chosen: null, notes: '' }),
  },
})
