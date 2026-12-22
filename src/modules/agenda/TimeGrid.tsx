import { useEffect, useRef, useState, type DragEvent, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { backgrounds } from '../../shared/colors.ts'
import { useClock } from '../../shared/dates.ts'
import type { CalendarItem } from '../../shared/module.ts'
import { MIN_HEIGHT, placeItems, toMinutes, toTime } from './layout.ts'

const SNAP = 15
const FULL = 1440
const heading = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric' })

interface TimeGridProps {
  days: string[]
  items: CalendarItem[]
  today: string
  onCreate: (day: string, start: string, end: string) => void
  onMove: (item: CalendarItem, day: string, time?: string) => void
}

/** Os horários do dia, um pixel por minuto. No PC, arrastar no vazio cria um bloco, e arrastar um item muda a hora. */
export function TimeGrid({ days, items, today, onCreate, onMove }: TimeGridProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const dragged = useRef<{ item: CalendarItem; offset: number }>(null)
  const now = useClock('HH:mm')
  const [block, setBlock] = useState<{ day: string; from: number; to: number }>()
  const allDay = items.filter(({ time }) => !time)

  useEffect(() => {
    // Abre pouco antes da hora atual, ou no começo da manhã.
    const minutes = days.includes(today) ? Math.max(0, toMinutes(now) - 90) : 6.5 * 60
    scroller.current?.scrollTo({ top: minutes })
    // Só ao abrir: rolar sozinho a cada minuto atrapalharia.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [days.join()])

  const minuteAt = (event: { clientY: number; currentTarget: Element }, snap = SNAP) => {
    const y = event.clientY - event.currentTarget.getBoundingClientRect().top
    return Math.max(0, Math.min(FULL - SNAP, Math.floor(y / snap) * snap))
  }

  function down(event: PointerEvent<HTMLDivElement>, day: string) {
    if (event.target !== event.currentTarget || event.button !== 0 || event.pointerType !== 'mouse') return
    event.currentTarget.setPointerCapture(event.pointerId)
    const from = minuteAt(event)
    setBlock({ day, from, to: from })
  }

  function up() {
    if (!block) return
    const [from, to] = [Math.min(block.from, block.to), Math.max(block.from, block.to)]
    setBlock(undefined)
    onCreate(block.day, toTime(from), toTime(Math.min(FULL - 1, to === from ? from + 60 : to + SNAP)))
  }

  function drop(event: DragEvent<HTMLDivElement>, day: string) {
    event.preventDefault()
    if (!dragged.current) return
    const y = event.clientY - event.currentTarget.getBoundingClientRect().top - dragged.current.offset
    onMove(dragged.current.item, day, toTime(Math.max(0, Math.min(FULL - SNAP, Math.round(y / SNAP) * SNAP))))
    dragged.current = null
  }

  return (
    <div className="card overflow-hidden p-0! md:p-0!">
      <div ref={scroller} className="max-h-[68dvh] overflow-y-auto">
        <div className="grid" style={{ gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0, 1fr))` }}>
          <div className="sticky top-0 z-2 bg-surface" />
          {days.map((day) => (
            <div key={day} className="sticky top-0 z-2 grid content-start gap-1 border-b border-line bg-surface px-1 py-2 text-center">
              {days.length > 1 && <p className={`text-sm font-bold ${day === today ? 'text-accent' : ''}`}>{heading.format(new Date(`${day}T12:00`)).replace('.,', '')}</p>}
              {allDay
                .filter((item) => item.day === day)
                .map((item) => (
                  <Block key={item.id} item={item} onDrag={(offset) => (dragged.current = { item, offset })} className="min-h-11 content-center" />
                ))}
            </div>
          ))}
          <div aria-hidden className="relative" style={{ height: FULL }}>
            {Array.from({ length: 23 }, (_, i) => (
              <span key={i} className="absolute right-2 -translate-y-1/2 text-xs text-muted tabular-nums" style={{ top: (i + 1) * 60 }}>
                {String(i + 1).padStart(2, '0')}:00
              </span>
            ))}
          </div>
          {days.map((day) => (
            <div
              key={day}
              onPointerDown={(event) => down(event, day)}
              onPointerMove={(event) => block && setBlock({ ...block, to: minuteAt(event) })}
              onPointerUp={up}
              onPointerCancel={() => setBlock(undefined)}
              onClick={(event) => {
                // Com o dedo, tocar em um horário vazio cria um evento de 1 hora.
                if (event.target !== event.currentTarget || (event.nativeEvent as globalThis.PointerEvent).pointerType === 'mouse') return
                const from = minuteAt(event, 60)
                onCreate(day, toTime(from), toTime(Math.min(FULL - 1, from + 60)))
              }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => drop(event, day)}
              className="relative border-l border-line select-none"
              style={{ height: FULL, backgroundImage: 'linear-gradient(var(--color-line) 1px, transparent 1px)', backgroundSize: '100% 60px' }}
            >
              {placeItems(items.filter((item) => item.day === day)).map(({ item, top, height, lane, lanes }) => (
                <Block
                  key={item.id}
                  item={item}
                  onDrag={(offset) => (dragged.current = { item, offset })}
                  className="absolute p-1.5! text-left"
                  style={{ top, height: Math.max(MIN_HEIGHT, height - 2), left: `calc(${(lane / lanes) * 100}% + 2px)`, width: `calc(${100 / lanes}% - 4px)` }}
                />
              ))}
              {block?.day === day && (
                <span className="pointer-events-none absolute inset-x-0.5 rounded-xl border-2 border-fill bg-soft px-2 text-sm font-semibold" style={{ top: Math.min(block.from, block.to), height: Math.abs(block.to - block.from) + SNAP }}>
                  {toTime(Math.min(block.from, block.to))}
                </span>
              )}
              {day === today && <span aria-hidden className="pointer-events-none absolute inset-x-0 z-1 h-0.5 bg-fill" style={{ top: toMinutes(now) }} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

interface BlockProps {
  item: CalendarItem
  className?: string
  style?: React.CSSProperties
  onDrag?: (offset: number) => void
}

export function Block({ item, className = '', style, onDrag }: BlockProps) {
  return (
    <Link
      to={item.to}
      draggable={Boolean(item.move && onDrag)}
      onDragStart={(event) => onDrag?.(event.clientY - event.currentTarget.getBoundingClientRect().top)}
      aria-label={`${item.label}: ${item.title}${item.time ? `, ${item.time}` : ''}${item.done ? ', concluído' : ''}`}
      className={`on-bright block overflow-hidden rounded-xl px-2 text-sm leading-tight font-semibold ${backgrounds[item.color]} ${item.done ? 'opacity-60' : ''} ${className}`}
      style={style}
    >
      <span className={`block truncate ${item.done ? 'line-through' : ''}`}>{item.title}</span>
      {item.time && <span className="block truncate text-xs font-medium">{item.time}</span>}
    </Link>
  )
}
