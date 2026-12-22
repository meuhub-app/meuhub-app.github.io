import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { appLinks } from './links.ts'

export function MorePage() {
  return (
    <>
      <h1 className="text-[1.75rem] leading-tight font-bold">Mais</h1>
      <ul className="mt-5">
        {appLinks.map(({ to, label, icon: Icon }) => (
          <li key={to} className="border-b border-line">
            <Link to={to} className="flex min-h-14 items-center gap-3">
              <Icon size={22} aria-hidden className="text-muted" />
              <span className="flex-1">{label}</span>
              <ChevronRight size={20} aria-hidden className="text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
