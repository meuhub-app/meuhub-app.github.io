import { dayOf } from '../../shared/dates.ts'
import type { Forms } from '../../shared/Dialogs.tsx'
import type { Item } from '../../shared/db/items.ts'
import { RepeatFields } from '../../shared/RepeatFields.tsx'
import { moveRepeat } from '../../shared/repeat.ts'
import { plain } from '../../shared/text.ts'

const inOut = { out: 'Gasto', in: 'Entrada' }

export function moneyForms(categories: string[], budgets: Item<'budget'>[]): Forms {
  const category = { name: 'category', label: 'Categoria', type: 'text' as const, suggest: categories }
  return {
    transaction: {
      create: 'Gasto ou entrada',
      color: 'blue',
      fields: [
        { name: 'cents', label: 'Valor', type: 'money', min: 1 },
        { name: 'type', label: 'Tipo', type: 'choice', options: inOut, half: true },
        { name: 'day', label: 'Dia', type: 'date', half: true },
        category,
        { name: 'note', label: 'Anotação', type: 'text', optional: true },
      ],
      start: () => ({ type: 'out', cents: null as never, category: '', day: dayOf(), note: '' }),
    },
    recurring: {
      create: 'Conta que se repete',
      color: 'violet',
      fields: [
        { name: 'note', label: 'Nome', type: 'text' },
        { name: 'cents', label: 'Valor', type: 'money', min: 1, half: true },
        { name: 'type', label: 'Tipo', type: 'choice', options: inOut, half: true },
        category,
        { name: 'subscription', label: 'É uma assinatura', type: 'check' },
        {
          name: 'repeat',
          label: 'Repetir',
          type: 'custom',
          render: (repeat, change) => (
            <div className="grid gap-5">
              <div className="grid gap-1.5">
                <label htmlFor="recurring-first" className="font-semibold">
                  Primeira vez
                </label>
                <input id="recurring-first" type="date" max="9999-12-31" required value={repeat.anchor} onChange={({ target }) => target.value && change(moveRepeat(repeat, target.value))} aria-describedby="recurring-first-hint" className="field" />
                <p id="recurring-first-hint" className="text-sm text-muted">
                  O app lança sozinho a partir deste dia, quando for aberto. Ele só anota: não paga nada.
                </p>
              </div>
              <RepeatFields always repeat={repeat} dueDate={repeat.anchor} onChange={(next) => next && change(next)} />
            </div>
          ),
        },
        { name: 'until', label: 'Última vez', type: 'date', optional: true, hint: 'Em branco: sem fim. Preencha quando cancelar.' },
      ],
      start: () => ({ type: 'out', cents: null as never, category: '', note: '', subscription: false, repeat: { unit: 'month', every: 1, weekdays: [], anchor: dayOf() }, until: null }),
    },
    budget: {
      create: 'Novo limite',
      color: 'amber',
      fields: [category, { name: 'cents', label: 'Limite por mês', type: 'money', min: 1 }],
      start: () => ({ category: '', cents: null as never }),
      problem: (values) => budgets.some(({ id, category }) => id !== (values as Item<'budget'>).id && plain(category) === plain(values.category ?? '')) && 'Esta categoria já tem um limite.',
    },
    goal: {
      create: 'Novo objetivo',
      color: 'cyan',
      fields: [
        { name: 'name', label: 'Objetivo', type: 'text' },
        { name: 'target', label: 'Quanto custa', type: 'money', min: 1, half: true },
        { name: 'saved', label: 'Já guardei', type: 'money', half: true },
        { name: 'day', label: 'Até quando', type: 'date', optional: true },
      ],
      start: () => ({ name: '', target: null as never, saved: 0, day: null }),
    },
    wish: {
      create: 'Novo desejo',
      color: 'pink',
      fields: [
        { name: 'name', label: 'O que quero', type: 'text' },
        { name: 'cents', label: 'Preço', type: 'money', optional: true },
        { name: 'link', label: 'Endereço da loja', type: 'text', optional: true },
        { name: 'done', label: 'Já comprei ou ganhei', type: 'check' },
      ],
      start: () => ({ name: '', cents: null, link: '', done: false }),
    },
  }
}
