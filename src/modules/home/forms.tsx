import { dayOf } from '../../shared/dates.ts'
import { DialogAttachments } from '../../shared/Attachments.tsx'
import type { Forms } from '../../shared/Dialogs.tsx'
import { RowsEditor } from '../../shared/RowsEditor.tsx'

interface Used {
  sections: string[]
  places: string[]
  people: string[]
}

export const homeForms = ({ sections, places, people }: Used): Forms => ({
  chore: {
    create: 'Nova tarefa de casa',
    color: 'amber',
    fields: [
      { name: 'name', label: 'Tarefa', type: 'text' },
      { name: 'every', label: 'A cada quantos dias', type: 'number', whole: true, min: 1, max: 999, half: true },
      { name: 'last', label: 'Última vez', type: 'date', optional: true, half: true },
      { name: 'who', label: 'Quem faz', type: 'text', optional: true, suggest: people },
    ],
    start: () => ({ name: '', every: 7, last: null, who: '' }),
  },
  shopping: {
    create: 'Item de compra',
    color: 'cyan',
    fields: [
      { name: 'name', label: 'Item', type: 'text' },
      { name: 'amount', label: 'Quanto', type: 'text', optional: true, half: true },
      { name: 'section', label: 'Seção', type: 'text', optional: true, half: true, suggest: sections },
      { name: 'bought', label: 'Já comprei', type: 'check' },
    ],
    start: () => ({ name: '', amount: '', section: '', bought: false }),
  },
  recipe: {
    create: 'Nova receita',
    color: 'coral',
    fields: [
      { name: 'name', label: 'Receita', type: 'text' },
      { name: 'minutes', label: 'Minutos', type: 'number', whole: true, optional: true, half: true },
      { name: 'servings', label: 'Porções', type: 'number', whole: true, min: 1, optional: true, half: true },
      { name: 'ingredients', label: 'Ingredientes', type: 'lines', optional: true, hint: 'Um por linha.' },
      { name: 'steps', label: 'Modo de fazer', type: 'lines', optional: true, hint: 'Um passo por linha.' },
      { name: 'link', label: 'Endereço do site ou vídeo', type: 'text', optional: true },
    ],
    start: () => ({ name: '', minutes: null, servings: null, ingredients: [], steps: [], link: '' }),
  },
  belonging: {
    create: 'Onde guardei',
    color: 'violet',
    fields: [
      { name: 'name', label: 'Objeto', type: 'text' },
      { name: 'place', label: 'Onde está', type: 'text', optional: true, suggest: places },
      { name: 'cents', label: 'Quanto custou', type: 'money', optional: true, half: true },
      { name: 'boughtDay', label: 'Comprado em', type: 'date', optional: true, half: true },
      { name: 'warranty', label: 'Garantia até', type: 'date', optional: true },
      { name: 'notes', label: 'Anotações', type: 'long', optional: true },
    ],
    start: () => ({ name: '', place: '', cents: null, boughtDay: null, warranty: null, notes: '' }),
    // Foto do objeto ou da nota fiscal.
    extra: ({ id }) => <DialogAttachments parentId={id} />,
  },
  packing: {
    create: 'Nova lista de mala',
    color: 'cyan',
    fields: [
      { name: 'name', label: 'Lista', type: 'text' },
      { name: 'items', label: 'O que levar', type: 'parts', noun: 'item' },
    ],
    start: () => ({ name: '', items: [] }),
  },
  trip: {
    create: 'Nova viagem',
    color: 'blue',
    fields: [
      { name: 'name', label: 'Viagem', type: 'text' },
      { name: 'place', label: 'Para onde', type: 'text', optional: true },
      { name: 'start', label: 'Ida', type: 'date', half: true },
      { name: 'end', label: 'Volta', type: 'date', half: true },
      {
        name: 'plan',
        label: 'Roteiro',
        type: 'custom',
        render: (value, change, { start }) => (
          <RowsEditor
            label="Roteiro"
            noun="parada"
            columns={[
              { name: 'day', label: 'Dia', type: 'date', required: true },
              { name: 'text', label: 'O que fazer', required: true },
            ]}
            value={value}
            blank={{ day: start ?? dayOf(), text: '' }}
            onChange={change}
          />
        ),
      },
      { name: 'notes', label: 'Anotações', type: 'long', optional: true },
    ],
    start: () => ({ name: '', place: '', start: dayOf(), end: dayOf(), plan: [], notes: '' }),
    problem: ({ start, end }) => start && end && end < start && 'A volta está antes da ida.',
  },
})
