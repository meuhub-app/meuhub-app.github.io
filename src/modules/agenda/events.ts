import { addMinutes, differenceInCalendarDays, differenceInMinutes, format, parseISO } from 'date-fns'
import { plusDays } from '../../shared/dates.ts'
import { db } from '../../shared/db/db.ts'
import { createItem, eraseItem, listItems, updateItem, type Fields, type Item } from '../../shared/db/items.ts'
import { moveToTrash, restoreFromTrash } from '../../shared/db/trash.ts'
import type { CalendarItem } from '../../shared/module.ts'
import { datesBetween, moveRepeat } from '../../shared/repeat.ts'

export type Event = Item<'event'>
export type EventValues = Pick<Fields['event'], 'title' | 'day' | 'start' | 'end' | 'place' | 'notes' | 'color' | 'repeat' | 'until'>
/** Em um evento que se repete, o que a mudança atinge. */
export type Scope = 'one' | 'next' | 'all'
type Undo = () => Promise<unknown>

export function occurrences({ day, repeat, until, except }: Pick<Event, 'day' | 'repeat' | 'until' | 'except'>, from: string, to: string) {
  if (!repeat) return day >= from && day <= to ? [day] : []
  const last = until && until < to ? until : to
  return last < from ? [] : datesBetween(repeat, from, last).filter((date) => !except.includes(date))
}

const plain = ({ title, day, start, end, place, notes, color, repeat, until }: EventValues): EventValues => ({ title, day, start, end, place, notes, color, repeat, until })
const read = async (id: string) => (await db.items.get(id)) as unknown as Event

/** Grava e devolve como desfazer. `occurrence` é o dia em que a pessoa tocou. */
export async function saveEvent(values: EventValues, event?: Event, occurrence?: string, scope: Scope = 'all'): Promise<Undo> {
  const next = { ...plain(values), title: values.title.trim(), until: values.repeat ? values.until : null }
  if (!event) {
    const created = await createItem('event', { ...next, except: [] })
    return () => moveToTrash(created.id)
  }
  const old = await read(event.id)
  const restore = () => updateItem<'event'>(old.id, { ...plain(old), except: old.except })
  const first = old.day
  if (!old.repeat || !occurrence || scope === 'all' || (scope === 'next' && occurrence <= first)) {
    // A janela mostra o dia tocado. O começo da série anda o mesmo tanto de dias.
    const day = occurrence && old.repeat ? plusDays(first, differenceInCalendarDays(parseISO(next.day), parseISO(occurrence))) : next.day
    const moved = differenceInCalendarDays(parseISO(day), parseISO(first))
    await updateItem<'event'>(old.id, {
      ...next,
      day,
      repeat: next.repeat && moveRepeat(next.repeat, day),
      except: next.repeat ? old.except.map((date) => plusDays(date, moved)) : [],
    })
    return restore
  }
  // Primeiro nasce o evento novo: se algo falhar no meio, nada some do calendário.
  const created = await createItem('event', {
    ...next,
    repeat: scope === 'one' ? null : next.repeat && moveRepeat(next.repeat, next.day),
    until: scope === 'one' ? null : next.until,
    except: [],
  })
  await cut(old, occurrence, scope)
  return async () => {
    await restore()
    await eraseItem(created.id)
  }
}

export async function removeEvent(event: Event, occurrence: string | undefined, scope: Scope): Promise<Undo> {
  const old = await read(event.id)
  if (!old.repeat || !occurrence || scope === 'all' || (scope === 'next' && occurrence <= old.day)) {
    await moveToTrash(old.id)
    return () => restoreFromTrash(old.id)
  }
  await cut(old, occurrence, scope)
  return () => updateItem<'event'>(old.id, { until: old.until, except: old.except })
}

function cut(event: Event, occurrence: string, scope: Scope) {
  return updateItem<'event'>(event.id, scope === 'one' ? { except: [...event.except, occurrence] } : { until: plusDays(occurrence, -1) })
}

/** Muda o começo e mantém a duração. */
export function shift(start: string, end: string | null, next: string) {
  if (!end) return { start: next, end: null }
  const base = parseISO('2027-01-01')
  const at = (time: string) => parseISO(`2027-01-01T${time}`)
  const finish = addMinutes(at(next), differenceInMinutes(at(end), at(start)))
  return { start: next, end: finish.getDate() === base.getDate() ? format(finish, 'HH:mm') : '23:59' }
}

export async function calendar(from: string, to: string): Promise<CalendarItem[]> {
  return (await listItems('event')).flatMap((event) =>
    occurrences(event, from, to).map((day) => ({
      id: `${event.id} ${day}`,
      day,
      time: event.start,
      end: event.end,
      title: event.title,
      label: 'Evento',
      color: event.color,
      to: `/agenda?dia=${day}&abrir=${event.id}`,
      move: async (nextDay, time) => {
        const times = time ? (event.start ? shift(event.start, event.end, time) : { start: time, end: null }) : {}
        // Arrastar um evento repetido muda só aquele dia.
        return saveEvent({ ...event, ...times, day: nextDay }, event, day, 'one')
      },
    })),
  )
}
