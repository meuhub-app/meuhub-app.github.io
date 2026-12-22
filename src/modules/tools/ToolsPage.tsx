import { Link } from 'react-router'
import { backgrounds } from '../../shared/colors.ts'
import { Screen } from '../../shared/Screen.tsx'
import { tools } from './tools.ts'

export function Component() {
  return (
    <Screen title="Ferramentas" text="Tudo funciona sem internet, no próprio aparelho." cover={{ color: 'blue', art: 'tools' }}>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {Object.entries(tools).map(([id, { name, about, icon: Icon, color }]) => (
          <li key={id}>
            <Link to={`/ferramentas/${id}`} className="card flex items-center gap-4">
              <span className={`grid size-14 shrink-0 place-items-center rounded-2xl text-on-bright ${backgrounds[color]}`}>
                <Icon size={26} aria-hidden />
              </span>
              <span className="grid">
                <span className="text-lg leading-snug font-bold tracking-[-0.02em]">{name}</span>
                <span className="text-muted">{about}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  )
}
