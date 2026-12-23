import { ChevronRight } from '../shared/icons.tsx'
import { Link } from 'react-router'
import { Art } from '../shared/Art.tsx'
import { backgrounds } from '../shared/colors.ts'
import { Screen } from '../shared/Screen.tsx'
import { appLinks } from './links.ts'
import { useModules } from './useModules.ts'

export function MorePage() {
  const modules = useModules()
  return (
    <Screen title="Tudo do seu hub" wide>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {modules.map(({ path, name, about, color, art }) => (
          <li key={path}>
            <Link to={path} className={`on-bright group relative flex h-48 flex-col overflow-hidden rounded-[1.75rem] p-4 ${backgrounds[color]}`}>
              <span className="text-lg leading-tight font-extrabold tracking-[-0.03em]">{name}</span>
              <span className="mt-0.5 text-sm leading-snug font-medium">{about}</span>
              <Art
                name={art}
                className="absolute right-0 bottom-0 h-25 transition-transform duration-300 ease-out group-hover:-translate-y-1.5 motion-reduce:transition-none"
              />
            </Link>
          </li>
        ))}
      </ul>
      <ul aria-label="O app" className="card mt-6 divide-y divide-line py-1.5">
        {appLinks.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link to={to} className="flex min-h-14 items-center gap-4 rounded-2xl font-semibold">
              <Icon size={22} aria-hidden className="text-muted" />
              <span className="flex-1">{label}</span>
              <ChevronRight size={20} aria-hidden className="text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  )
}
