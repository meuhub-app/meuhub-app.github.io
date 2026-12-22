import { ChevronRight, Plus, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { backgrounds, type Color } from './colors.ts'

/** Parte de uma tela, com título e, se houver, um botão de adicionar. */
export function Section({ title, onAdd, addLabel = 'Adicionar', action, children }: { title: string; onAdd?: () => void; addLabel?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="mt-8">
      <div className="mb-3 flex min-h-11 items-center justify-between gap-3">
        <h2 className="heading">{title}</h2>
        {action}
        {onAdd && (
          <button type="button" onClick={onAdd} aria-label={`${addLabel}: ${title}`} className="button shrink-0 px-4">
            <Plus size={20} strokeWidth={2.5} aria-hidden />
            {addLabel}
          </button>
        )}
      </div>
      {children}
    </section>
  )
}

export function Rows({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ul aria-label={label} className="card grid divide-y divide-line py-1.5">
      {children}
    </ul>
  )
}

interface RowProps {
  title: string
  color?: Color
  icon?: LucideIcon
  /** No lugar do ícone: uma caixa de marcar, por exemplo. */
  lead?: ReactNode
  meta?: ReactNode
  /** Texto ou botão no fim da linha. */
  end?: ReactNode
  done?: boolean
  onOpen?: () => void
  to?: string
}

/** Linha de lista: ícone colorido, título, detalhes e o que fica no fim. */
export function Row({ title, color = 'blue', icon: Icon, lead, meta, end, done, onOpen, to }: RowProps) {
  const text = (
    <span className="grid min-h-11 flex-1 content-center text-left">
      <span className={`leading-snug font-semibold wrap-anywhere ${done ? 'text-muted line-through' : ''}`}>{title}</span>
      {meta && <span className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted">{meta}</span>}
    </span>
  )
  return (
    <li className="flex min-h-15 items-center gap-3.5 py-1.5">
      {lead}
      {Icon && (
        <span className={`grid size-10.5 shrink-0 place-items-center rounded-full text-on-bright ${backgrounds[color]}`}>
          <Icon size={20} aria-hidden />
        </span>
      )}
      {to ? (
        <Link to={to} className="flex min-w-0 flex-1 rounded-xl">
          {text}
        </Link>
      ) : onOpen ? (
        <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 rounded-xl">
          {text}
        </button>
      ) : (
        <span className="flex min-w-0 flex-1">{text}</span>
      )}
      {end}
      {to && !end && <ChevronRight size={20} aria-hidden className="shrink-0 text-muted" />}
    </li>
  )
}

export function Check({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <label className="-ml-2 grid size-11 shrink-0 place-items-center">
      <input type="checkbox" className="check" checked={checked} onChange={onChange} aria-label={label} />
    </label>
  )
}

export function IconButton({ label, icon: Icon, onClick, disabled }: { label: string; icon: LucideIcon; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-raised hover:text-ink disabled:opacity-40"
    >
      <Icon size={20} aria-hidden />
    </button>
  )
}

/** Tela sem nada ainda: diz para que serve e já oferece o primeiro passo. */
export function Empty({ title, text, art, children }: { title: string; text?: string; art?: ReactNode; children?: ReactNode }) {
  return (
    <div className="card mt-5 grid justify-items-start gap-2 p-6 md:p-8">
      {art}
      <h2 className="heading">{title}</h2>
      {text && <p className="max-w-prose text-muted">{text}</p>}
      {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}

export function Stats({ children }: { children: ReactNode }) {
  return <dl className="mt-4 grid grid-cols-2 gap-3 max-md:*:last:odd:col-span-2 md:grid-cols-4">{children}</dl>
}

export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return (
    <div className="card flex flex-col justify-between gap-1 p-4">
      <dt className="text-sm font-medium text-muted">{label}</dt>
      <dd className="text-2xl font-extrabold tracking-[-0.03em] wrap-anywhere">{value}</dd>
      {note && <dd className="text-sm text-muted">{note}</dd>}
    </div>
  )
}

/** Quanto de um total. O texto ao lado diz o número: a barra só ajuda a enxergar. */
export function Meter({ value, max, color = 'blue', label }: { value: number; max: number; color?: Color | 'done' | 'danger'; label: string }) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0
  const paint = color === 'done' ? 'bg-done' : color === 'danger' ? 'bg-danger' : backgrounds[color]
  return (
    <div role="img" aria-label={label} className="h-3 w-full overflow-hidden rounded-full bg-raised">
      <div className={`h-full rounded-full ${paint}`} style={{ width: `${percent}%` }} />
    </div>
  )
}

interface Bar {
  label: string
  value: number
  /** O valor por extenso. */
  text: string
}

/** Gráfico de barras deitadas, com o valor escrito em cada uma. Sem `max`, a maior barra ocupa a largura toda. Em porcentagem, use 100. */
export function Bars({ label, bars, color = 'blue', max = Math.max(...bars.map(({ value }) => value), 1) }: { label: string; bars: Bar[]; color?: Color; max?: number }) {
  return (
    <ul aria-label={label} className="grid gap-3">
      {bars.map((bar, i) => (
        <li key={i} className="grid gap-1">
          <p className="flex justify-between gap-3 text-sm">
            <span className="min-w-0 font-semibold wrap-anywhere">{bar.label}</span>
            <span className="shrink-0 text-muted tabular-nums">{bar.text}</span>
          </p>
          <div aria-hidden className="h-3 rounded-r-full bg-raised">
            <div className={`h-full rounded-r-full ${backgrounds[color]}`} style={{ width: `${(bar.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Escolha entre poucas opções, todas à vista. */
export function Pills<T extends string>({ label, options, value, onChange }: { label: string; options: Record<T, string>; value: T; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {(Object.keys(options) as T[]).map((id) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)} className="toggle rounded-full px-4 font-semibold">
          {options[id]}
        </button>
      ))}
    </div>
  )
}
