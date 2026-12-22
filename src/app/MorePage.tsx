import { ChevronRight, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router'

export function MorePage() {
  return (
    <>
      <h1 className="text-[1.75rem] leading-tight font-bold">Mais</h1>
      <ul className="mt-5">
        <li className="border-b border-line">
          <Link to="/configuracoes" className="flex min-h-14 items-center gap-3">
            <SlidersHorizontal size={22} aria-hidden className="text-muted" />
            <span className="flex-1">Configurações</span>
            <ChevronRight size={20} aria-hidden className="text-muted" />
          </Link>
        </li>
      </ul>
    </>
  )
}
