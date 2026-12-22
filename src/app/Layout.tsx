import { Ellipsis, House, PanelLeft, Plus, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { readPreference, savePreference } from '../shared/preference.ts'
import { BackupNotice } from './BackupNotice.tsx'
import { appLinks } from './links.ts'
import { modules } from './modules.ts'
import { UpdateNotice } from './UpdateNotice.tsx'

const homeLink = { to: '/', label: 'Início', icon: House }
const sidebarLinks = [
  homeLink,
  ...modules.map(({ path, name, icon }) => ({ to: path, label: name, icon })),
  ...appLinks,
]
const [main] = modules

/** Tecla N: o mesmo que o botão "+". Não vale enquanto se digita nem com uma janela aberta. */
function useAddShortcut() {
  const navigate = useNavigate()
  useEffect(() => {
    function press(event: KeyboardEvent) {
      const { key, ctrlKey, altKey, metaKey, repeat, target } = event
      if (key.toLowerCase() !== 'n' || ctrlKey || altKey || metaKey || repeat) return
      if ((target as Element).closest('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return
      event.preventDefault()
      navigate(main.add.path)
    }
    document.addEventListener('keydown', press)
    return () => document.removeEventListener('keydown', press)
  }, [navigate])
}

export function Layout() {
  const [sidebar, setSidebar] = useState(() => readPreference('sidebar', ['open', 'closed'], 'open'))
  const open = sidebar === 'open'
  const { pathname } = useLocation()

  useAddShortcut()

  function toggleSidebar() {
    const next = open ? 'closed' : 'open'
    setSidebar(next)
    savePreference('sidebar', next)
  }

  return (
    <div className="flex min-h-dvh">
      <aside className={`on-cover shadow-[1px_0_var(--cover)] sticky top-0 hidden h-dvh shrink-0 flex-col gap-1 p-2.5 md:flex ${open ? 'w-56' : 'w-16'}`}>
        <div className="mb-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-expanded={open}
            aria-label={open ? 'Recolher menu' : 'Abrir menu'}
            title={open ? 'Recolher menu' : 'Abrir menu'}
            className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-raised hover:text-ink"
          >
            <PanelLeft size={22} aria-hidden />
          </button>
          {open && <p className="text-lg font-extrabold tracking-tight">Meu Hub</p>}
        </div>
        <nav aria-label="Menu principal" className="flex flex-col gap-1">
          {sidebarLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              title={open ? undefined : label}
              className="flex min-h-11 items-center gap-3 rounded-xl px-2.5 text-muted hover:text-ink aria-[current=page]:bg-raised aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              <Icon size={22} aria-hidden className="shrink-0" />
              <span className={open ? '' : 'sr-only'}>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="bg-cover">
          <UpdateNotice />
          <BackupNotice />
        </div>
        <Outlet />
      </main>

      <nav
        aria-label="Menu principal"
        className="fixed inset-x-0 bottom-0 grid grid-cols-4 items-center border-t border-line bg-surface px-2 pt-1 pb-2 md:hidden"
      >
        <BottomLink {...homeLink} current={pathname === '/'} />
        <BottomLink to={main.path} label={main.name} icon={main.icon} current={pathname.startsWith(main.path)} />
        <Link
          to={main.add.path}
          aria-label={main.add.label}
          className="button button-primary -mt-6 size-15 justify-self-center rounded-2xl p-0 shadow-[0_0_0_5px_var(--color-surface)]"
        >
          <Plus size={28} strokeWidth={2.5} aria-hidden />
        </Link>
        <BottomLink to="/mais" label="Mais" icon={Ellipsis} current={pathname !== '/' && !pathname.startsWith(main.path)} />
      </nav>
    </div>
  )
}

function BottomLink({ to, label, icon: Icon, current }: { to: string; label: string; icon: LucideIcon; current: boolean }) {
  return (
    <Link
      to={to}
      aria-current={current ? 'page' : undefined}
      className="flex min-h-12 min-w-20 flex-col items-center justify-center justify-self-center rounded-lg px-2 text-sm text-muted aria-[current=page]:font-semibold aria-[current=page]:text-accent"
    >
      <Icon size={24} aria-hidden />
      {label}
    </Link>
  )
}
