import type { Icon as IconType } from './icons.tsx'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { backgrounds, type Color } from './colors.ts'

/** Cartão do Início: um número ou frase que importa hoje, e o toque abre o módulo. */
export function HomeCard({ to, title, icon: Icon, color, value, children }: { to: string; title: string; icon: IconType; color: Color; value: ReactNode; children?: ReactNode }) {
  return (
    <Link to={to} className="card flex flex-col gap-2 p-4">
      <span className="flex items-center gap-2 text-sm font-semibold text-muted">
        <span className={`grid size-8 place-items-center rounded-full text-on-bright ${backgrounds[color]}`}>
          <Icon size={17} aria-hidden />
        </span>
        {title}
      </span>
      <span className="mt-auto text-xl leading-tight font-extrabold tracking-[-0.03em] wrap-anywhere">{value}</span>
      {children && <span className="text-sm text-muted">{children}</span>}
    </Link>
  )
}
