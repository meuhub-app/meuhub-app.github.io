import { getDay, parseISO } from 'date-fns'
import { useState } from 'react'
import { dayOf } from './dates.ts'
import type { Repeat } from './db/db.ts'
import { Field } from './Field.tsx'
import { MAX_EVERY, repeatText, shortWeekday } from './repeat.ts'

const unitNames = { day: 'dias', week: 'semanas', month: 'meses', year: 'anos' }

interface RepeatFieldsProps {
  repeat: Repeat | null
  dueDate: string
  onChange: (repeat: Repeat | null) => void
  /** Sem a opção "Não repetir". */
  always?: boolean
}

export function RepeatFields({ repeat, dueDate, onChange, always }: RepeatFieldsProps) {
  const [every, setEvery] = useState(String(repeat?.every ?? 1))
  const anchor = dueDate || dayOf()

  function chooseUnit(unit: Repeat['unit'] | '') {
    const weekdays = unit === 'week' ? [getDay(parseISO(anchor))] : []
    setEvery('1')
    onChange(unit ? { unit, every: 1, weekdays, anchor } : null)
  }

  return (
    <div>
      <Field label="Repetir">
        {(id) => (
          <select
            id={id}
            value={repeat?.unit ?? ''}
            onChange={(event) => chooseUnit(event.target.value as Repeat['unit'] | '')}
            className="field"
          >
            {!always && <option value="">Não repetir</option>}
            <option value="day">Por dia</option>
            <option value="week">Por semana</option>
            <option value="month">Por mês</option>
            <option value="year">Por ano</option>
          </select>
        )}
      </Field>
      {repeat && (
        <div className="mt-3 grid gap-3">
          <label className="flex items-center gap-2">
            A cada
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_EVERY}
              value={every}
              onChange={(event) => {
                setEvery(event.target.value)
                const amount = Number(event.target.value)
                if (Number.isInteger(amount) && amount >= 1 && amount <= MAX_EVERY) onChange({ ...repeat, every: amount })
              }}
              onBlur={() => setEvery(String(repeat.every))}
              className="field w-20 text-center"
            />
            {unitNames[repeat.unit]}
          </label>
          {repeat.unit === 'week' && (
            <fieldset>
              <legend className="sr-only">Dias da semana</legend>
              <div className="grid grid-cols-7 gap-0.5">
                {[0, 1, 2, 3, 4, 5, 6].map((day) => {
                  const on = repeat.weekdays.includes(day)
                  const weekdays = on ? repeat.weekdays.filter((other) => other !== day) : [...repeat.weekdays, day]
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={on}
                      // Pelo menos um dia precisa ficar marcado.
                      onClick={() => weekdays.length > 0 && onChange({ ...repeat, weekdays })}
                      className="toggle"
                    >
                      {shortWeekday(day)}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          )}
          <p className="text-sm text-muted">{repeatText(repeat)}.</p>
        </div>
      )}
    </div>
  )
}
