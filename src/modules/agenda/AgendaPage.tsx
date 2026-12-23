import { endOfMonth, endOfWeek, parseISO, startOfMonth, startOfWeek } from 'date-fns'
import { CalendarArrowDown, ChevronLeft, ChevronRight, Plus } from '../../shared/icons.tsx'
import { useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { backgrounds } from '../../shared/colors.ts'
import { dayOf, formatDay, plusDays, useToday } from '../../shared/dates.ts'
import { downloadIcs } from '../../shared/ics.ts'
import type { CalendarItem } from '../../shared/module.ts'
import { readPreference, savePreference } from '../../shared/preference.ts'
import { useWeekStart } from '../../shared/weekStart.ts'
import { Screen } from '../../shared/Screen.tsx'
import { IconButton, Pills } from '../../shared/ui.tsx'
import { useSave } from '../../shared/useSave.ts'
import { useUndo } from '../../shared/useUndo.tsx'
import { EventDialog } from './EventDialog.tsx'
import type { EventValues } from './events.ts'
import { Block, TimeGrid } from './TimeGrid.tsx'
import { useCalendar } from './useCalendar.ts'

const views = { dia: 'Dia', semana: 'Semana', mes: 'Mês' }
type View = keyof typeof views
const names = {
  dia: new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }),
  mes: new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }),
  short: new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' }),
  weekday: new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }),
}
const date = (day: string) => new Date(`${day}T12:00`)

function daysBetween(from: string, to: string) {
  const days = [from]
  while (days.at(-1)! < to) days.push(plusDays(days.at(-1)!, 1))
  return days
}

export function Component() {
  const today = useToday()
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const asked = params.get('dia') ?? ''
  const day = /^\d{4}-\d\d-\d\d$/.test(asked) && !Number.isNaN(date(asked).getTime()) ? asked : today
  const [stored, setStored] = useState(() => readPreference('agenda-view', Object.keys(views) as View[], 'mes'))
  const view = (Object.hasOwn(views, params.get('ver') ?? '') ? params.get('ver') : stored) as View
  const weekStartsOn = useWeekStart()
  const [save, error] = useSave()
  const { undoBar, offerUndo } = useUndo(save)

  const at = parseISO(day)
  const [from, to] = view === 'dia' ? [day, day] : view === 'semana' ? [dayOf(startOfWeek(at, { weekStartsOn })), dayOf(endOfWeek(at, { weekStartsOn }))] : [dayOf(startOfWeek(startOfMonth(at), { weekStartsOn })), dayOf(endOfWeek(endOfMonth(at), { weekStartsOn }))]
  const days = daysBetween(from, to)
  const items = useCalendar(from, to) ?? []
  const year = useCalendar(today, plusDays(today, 365))

  function go(changes: Record<string, string>, options: object = { replace: true }) {
    const next = new URLSearchParams(params)
    next.delete('abrir')
    next.delete('novo')
    for (const [name, value] of Object.entries(changes)) next.set(name, value)
    setParams(next, options)
  }

  function step(direction: number) {
    if (view === 'dia') return go({ dia: plusDays(day, direction) })
    if (view === 'semana') return go({ dia: plusDays(day, direction * 7) })
    go({ dia: dayOf(new Date(at.getFullYear(), at.getMonth() + direction, 1)) })
  }

  function showAs(next: View) {
    savePreference('agenda-view', next)
    setStored(next)
    go({ ver: next })
  }

  const create = (initial?: Partial<EventValues>) => go({ novo: 'event', ...(initial?.day && { dia: initial.day }) }, { state: { openedHere: true, initial } })

  async function move(item: CalendarItem, nextDay: string, time?: string) {
    if (!item.move || (nextDay === item.day && (!time || time === item.time))) return
    let undo: () => Promise<unknown> = async () => {}
    if (await save(item.move(nextDay, time).then((back) => (undo = back)))) offerUndo({ text: `Mudou para ${formatDay(nextDay, today)}${time ? `, ${time}` : ''}`, undo })
  }

  const title = view === 'mes' ? names.mes.format(at) : view === 'dia' ? names.dia.format(at) : `${names.short.format(date(from))} a ${names.short.format(date(to))}`
  const grid = { items, today, onMove: move, onCreate: (chosen: string, start: string, end: string) => create({ day: chosen, start, end }) }

  return (
    <Screen
      title="Agenda"
      text="Aulas, provas, tarefas e eventos no mesmo lugar"
      cover={{ color: 'blue', art: 'agenda' }}
      wide
      action={
        <button type="button" onClick={() => create({ day })} className="button button-primary">
          <Plus size={20} aria-hidden />
          Novo evento
        </button>
      }
    >
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      <div className="mt-5 mb-3 flex flex-wrap items-center gap-x-2 gap-y-3">
        <div className="flex items-center">
          <IconButton label="Anterior" icon={ChevronLeft} onClick={() => step(-1)} />
          <IconButton label="Próximo" icon={ChevronRight} onClick={() => step(1)} />
        </div>
        <h2 className="heading flex-1 first-letter:uppercase">{title}</h2>
        <button type="button" onClick={() => go({ dia: today })} className="button px-4">
          Hoje
        </button>
        <Pills label="Ver por" options={views} value={view} onChange={showAs} />
      </div>

      {view === 'dia' && <TimeGrid days={days} {...grid} />}
      {view === 'semana' && (
        <>
          <div className="max-md:hidden">
            <TimeGrid days={days} {...grid} />
          </div>
          {/* No celular, sete colunas não cabem: vira uma lista por dia. */}
          <div className="grid gap-3 md:hidden">
            {days.map((other) => (
              <DayItems key={other} day={other} items={items} today={today} onCreate={() => create({ day: other })} />
            ))}
          </div>
        </>
      )}
      {view === 'mes' && (
        <>
          <Month days={days} month={day.slice(0, 7)} selected={day} items={items} today={today} onSelect={(other) => go({ dia: other })} onMove={move} />
          <div className="mt-4">
            <DayItems day={day} items={items} today={today} onCreate={() => create({ day })} />
          </div>
        </>
      )}
      <section className="card mt-4 grid gap-3">
        <h2 className="font-bold">Quer que o celular avise?</h2>
        <p className="text-muted">Fechado, este app não toca alarme. Baixe os próximos 12 meses e abra o arquivo no calendário do celular: ele avisa por você. Mudou algo aqui? Baixe de novo.</p>
        <button type="button" disabled={!year} onClick={() => downloadIcs(year!.filter(({ label, done }) => label !== 'Aula' && !done))} className="button justify-self-start">
          <CalendarArrowDown size={20} aria-hidden />
          Baixar para o calendário
        </button>
      </section>
      <EventDialog
        initial={state?.initial}
        onDone={(text, undo) => offerUndo({ text, undo })}
        onClosed={() => (state?.openedHere ? navigate(-1) : go({}))}
      />
      {undoBar}
    </Screen>
  )
}

function DayItems({ day, items, today, onCreate }: { day: string; items: CalendarItem[]; today: string; onCreate: () => void }) {
  const own = items.filter((item) => item.day === day)
  return (
    <section aria-label={names.dia.format(date(day))} className="card">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <h3 className={`font-bold first-letter:uppercase ${day === today ? 'text-accent' : ''}`}>{names.dia.format(date(day))}</h3>
        <IconButton label={`Novo evento em ${names.short.format(date(day))}`} icon={Plus} onClick={onCreate} />
      </div>
      {own.length === 0 ? (
        <p className="text-muted">Nada marcado.</p>
      ) : (
        <ul className="mt-1 grid gap-1.5">
          {own.map((item) => (
            <li key={item.id} className="grid grid-cols-[3.25rem_1fr] items-center gap-2">
              <span className="text-sm font-semibold text-muted tabular-nums">{item.time ?? 'dia'}</span>
              <Block item={{ ...item, time: null }} className="min-h-11 content-center px-3.5! text-base!" />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

interface MonthProps {
  days: string[]
  month: string
  selected: string
  items: CalendarItem[]
  today: string
  onSelect: (day: string) => void
  onMove: (item: CalendarItem, day: string) => void
}

const CHIPS = 3

function Month({ days, month, selected, items, today, onSelect, onMove }: MonthProps) {
  const dragged = useRef<CalendarItem>(null)
  return (
    <div className="card p-1! md:p-3!">
      <div aria-hidden className="grid grid-cols-7 pb-1 text-center text-sm font-semibold text-muted">
        {days.slice(0, 7).map((day) => (
          <span key={day}>{names.weekday.format(date(day)).replace('.', '')}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 md:gap-1">
        {days.map((day) => {
          const own = items.filter((item) => item.day === day)
          const chosen = day === selected
          return (
            <div
              key={day}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (dragged.current) onMove(dragged.current, day)
                dragged.current = null
              }}
              className={`relative min-w-0 rounded-2xl md:min-h-27 md:p-1 ${chosen ? 'bg-soft' : ''} ${day.startsWith(month) ? '' : 'opacity-60'}`}
            >
              <button
                type="button"
                aria-pressed={chosen}
                aria-label={`${names.dia.format(date(day))}, ${own.length === 1 ? '1 item' : `${own.length} itens`}`}
                onClick={() => onSelect(day)}
                className="grid min-h-13 w-full content-start justify-items-center gap-1 rounded-2xl pt-1.5 md:min-h-11 md:justify-items-start md:pl-1.5"
              >
                <span className={`grid size-7 place-items-center rounded-full font-semibold ${day === today ? 'bg-fill text-on-bright' : ''}`}>{Number(day.slice(8))}</span>
                <span aria-hidden className="flex h-2 gap-0.5 md:hidden">
                  {own.slice(0, 3).map((item) => (
                    <span key={item.id} className={`size-1.5 rounded-full ${backgrounds[item.color]}`} />
                  ))}
                </span>
              </button>
              <div className="grid gap-0.5 max-md:hidden">
                {own.slice(0, CHIPS).map((item) => (
                  <MonthChip key={item.id} item={item} onDrag={() => (dragged.current = item)} />
                ))}
                {own.length > CHIPS && <span className="px-1.5 text-xs text-muted">mais {own.length - CHIPS}</span>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Atalho do mouse: pequeno, mas o mesmo item aparece grande na lista do dia, embaixo do mês. */
function MonthChip({ item, onDrag }: { item: CalendarItem; onDrag: () => void }) {
  return (
    <span draggable={Boolean(item.move)} onDragStart={onDrag} title={`${item.time ?? ''} ${item.title}`.trim()} className={`on-bright block truncate rounded-lg px-1.5 py-0.5 text-xs font-semibold ${backgrounds[item.color]} ${item.done ? 'line-through opacity-60' : ''}`}>
      {item.title}
    </span>
  )
}
