import { Moon, Plus, Undo2 } from '../../shared/icons.tsx'
import { AutoForm } from '../../shared/Dialogs.tsx'
import { formatDay } from '../../shared/dates.ts'
import { createItem, useItems, type Item } from '../../shared/db/items.ts'
import { saveSettings } from '../../shared/db/settings.ts'
import { moveToTrash } from '../../shared/db/trash.ts'
import { Bars, Meter, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { qualities } from './forms.tsx'
import { formatHours, formatLiters, healthDefaults, lastNights, SETTINGS_KEY, sleepMinutes } from './health.ts'

const cups = [200, 300, 500]

export function WaterTab({ water, drunk, goal, today }: { water: Item<'water'>[]; drunk: number; goal: number; today: string }) {
  const { open, create } = useDialogs()
  const nights = useItems('sleep')
  const [save, error] = useSave()
  const last = water.findLast(({ day }) => day === today)
  const week = nights ? lastNights(nights, today, 7) : []
  const slept = week.filter(({ minutes }) => minutes > 0)

  return (
    <>
      <section aria-label="Água" className="card mt-4 grid gap-4">
        <div className="flex items-end justify-between gap-3">
          <h2 className="heading">Água</h2>
          <p className="text-2xl font-extrabold tracking-[-0.03em]">
            {formatLiters(drunk)} <span className="text-base font-semibold tracking-normal text-muted">de {formatLiters(goal)}</span>
          </p>
        </div>
        <Meter value={drunk} max={goal} color="cyan" label={`${formatLiters(drunk)} de ${formatLiters(goal)}`} />
        <div className="flex flex-wrap gap-2">
          {cups.map((ml) => (
            <button key={ml} type="button" onClick={() => save(createItem('water', { day: today, ml }))} className="button">
              <Plus size={18} aria-hidden />
              {ml} ml
            </button>
          ))}
          {last && (
            <button type="button" onClick={() => save(moveToTrash(last.id))} className="button button-quiet">
              <Undo2 size={18} aria-hidden />
              Tirar o último ({last.ml} ml)
            </button>
          )}
        </div>
        <p role="alert" className="font-semibold text-danger empty:hidden">
          {error}
        </p>
        {drunk >= goal && <p className="font-semibold">Meta de hoje cumprida.</p>}
        <div className="max-w-60">
          <AutoForm id="water" initial={{ waterGoal: goal }} fields={[{ name: 'waterGoal', label: 'Meta por dia (ml)', type: 'number', whole: true, min: 200, max: 10000 }]} onSave={(changes) => save(saveSettings(SETTINGS_KEY, healthDefaults, changes))} />
        </div>
      </section>
      <Section title="Sono" onAdd={() => create('sleep')} addLabel="Anotar">
        {!nights || nights.length === 0 ? (
          <p className="card text-muted">Anote a hora em que dormiu e acordou para ver a sua média.</p>
        ) : (
          <div className="grid items-start gap-3 lg:grid-cols-2">
            <div className="card grid gap-4">
              <h3 className="font-bold">
                Últimas 7 noites
                {slept.length > 0 && <span className="font-medium text-muted">, média de {formatHours(Math.round(slept.reduce((sum, { minutes }) => sum + minutes, 0) / slept.length))}</span>}
              </h3>
              <Bars label="Horas de sono" color="violet" bars={week.map(({ day, minutes }) => ({ label: formatDay(day, today), value: minutes, text: minutes > 0 ? formatHours(minutes) : 'não anotado' }))} />
            </div>
            <Rows label="Noites">
              {nights
                .toSorted((a, b) => (a.day < b.day ? 1 : -1))
                .slice(0, 7)
                .map((night) => (
                  <Row
                    key={night.id}
                    title={formatDay(night.day, today)}
                    icon={Moon}
                    color="violet"
                    meta={`${night.start} às ${night.end}, noite ${qualities[night.quality as keyof typeof qualities].toLowerCase()}`}
                    end={<span className="shrink-0 font-bold">{formatHours(sleepMinutes(night))}</span>}
                    onOpen={() => open(night.id)}
                  />
                ))}
            </Rows>
          </div>
        )}
      </Section>
    </>
  )
}
