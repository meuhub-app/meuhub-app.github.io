import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { Screen } from '../shared/Screen.tsx'
import { appLinks } from './links.ts'

export function MorePage() {
  return (
    <Screen title="Mais">
      <ul className="card divide-y divide-line py-1.5">
        {appLinks.map(({ to, label, icon: Icon, color }) => (
          <li key={to}>
            <Link to={to} className="flex min-h-18 items-center gap-4 rounded-2xl text-lg font-semibold">
              <span className={`grid size-11.5 place-items-center rounded-full text-on-bright ${color}`}>
                <Icon size={22} aria-hidden />
              </span>
              <span className="flex-1">{label}</span>
              <ChevronRight size={20} aria-hidden className="text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  )
}
