import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { Screen } from '../shared/Screen.tsx'
import { appLinks } from './links.ts'

export function MorePage() {
  return (
    <Screen title="Mais">
      <ul className="-mt-3">
        {appLinks.map(({ to, label, icon: Icon }) => (
          <li key={to} className="border-b border-line">
            <Link to={to} className="flex min-h-16 items-center gap-4 text-lg font-semibold">
              <Icon size={24} aria-hidden className="text-accent" />
              <span className="flex-1">{label}</span>
              <ChevronRight size={20} aria-hidden className="text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  )
}
