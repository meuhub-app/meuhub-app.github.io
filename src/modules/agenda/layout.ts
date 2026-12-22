import type { CalendarItem } from '../../shared/module.ts'

/** Na grade, um minuto é um pixel. Menos que isso não daria para tocar com o dedo. */
export const MIN_HEIGHT = 44
const DEFAULT = 60

export const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
export const toTime = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

export interface Placed {
  item: CalendarItem
  top: number
  height: number
  /** Coluna e quantas colunas dividem o mesmo horário. */
  lane: number
  lanes: number
}

/** Itens no mesmo horário ficam lado a lado. */
export function placeItems(items: CalendarItem[]): Placed[] {
  const sorted = items
    .filter(({ time }) => time)
    .map((item) => {
      const top = Math.min(toMinutes(item.time!), 1440 - MIN_HEIGHT)
      const end = item.end && item.end > item.time! ? toMinutes(item.end) : top + (item.label === 'Tarefa' ? MIN_HEIGHT : DEFAULT)
      return { item, top, height: Math.min(Math.max(end - top, MIN_HEIGHT), 1440 - top), lane: 0, lanes: 1 }
    })
    .toSorted((a, b) => a.top - b.top || b.height - a.height)

  let group: Placed[] = []
  let groupEnd = 0
  const close = () => {
    const lanes = Math.max(0, ...group.map(({ lane }) => lane)) + 1
    for (const placed of group) placed.lanes = lanes
    group = []
  }
  for (const placed of sorted) {
    if (placed.top >= groupEnd) {
      close()
      groupEnd = 0
    }
    const busy = group.filter(({ top, height }) => top + height > placed.top).map(({ lane }) => lane)
    while (busy.includes(placed.lane)) placed.lane++
    group.push(placed)
    groupEnd = Math.max(groupEnd, placed.top + placed.height)
  }
  close()
  return sorted
}
