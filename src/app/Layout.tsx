import { PanelLeft, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { readPreference, savePreference } from '../shared/preference.ts'

const links = [{ to: '/configuracoes', label: 'Configurações', icon: SlidersHorizontal }]

export function Layout() {
  const [sidebar, setSidebar] = useState(() => readPreference('sidebar', ['open', 'closed'], 'open'))
  const open = sidebar === 'open'

  function toggleSidebar() {
    const next = open ? 'closed' : 'open'
    setSidebar(next)
    savePreference('sidebar', next)
  }

  return (
    <div className="flex min-h-dvh">
      <aside
        className={`sticky top-0 hidden h-dvh shrink-0 flex-col gap-1 border-r border-line bg-surface p-2.5 md:flex ${open ? 'w-56' : 'w-16'}`}
      >
        <button
          type="button"
          onClick={toggleSidebar}
          aria-expanded={open}
          aria-label={open ? 'Recolher menu' : 'Abrir menu'}
          title={open ? 'Recolher menu' : 'Abrir menu'}
          className="grid size-11 place-items-center rounded-lg text-muted hover:bg-raised hover:text-ink"
        >
          <PanelLeft size={22} aria-hidden />
        </button>
        <nav aria-label="Menu principal" className="flex flex-col gap-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={open ? undefined : label}
              className="flex min-h-11 items-center gap-3 rounded-lg px-2.5 text-muted hover:text-ink aria-[current=page]:bg-raised aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              <Icon size={22} aria-hidden className="shrink-0" />
              <span className={open ? '' : 'sr-only'}>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 flex-1 px-5 pt-8 pb-28 md:px-10 md:pb-10">
        <div className="max-w-2xl">
          <Outlet />
        </div>
      </main>

      <nav
        aria-label="Menu principal"
        className="fixed inset-x-0 bottom-0 flex justify-around border-t border-line bg-surface p-2 md:hidden"
      >
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className="flex min-h-12 min-w-20 flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-sm text-muted aria-[current=page]:font-semibold aria-[current=page]:text-accent"
          >
            <Icon size={24} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
