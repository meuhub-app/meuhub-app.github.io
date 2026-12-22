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
      if ((target as Element).closest('input:not([type=checkbox]), textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return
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
      <aside className={`sticky top-0 hidden h-dvh shrink-0 flex-col gap-1 bg-surface p-3.5 md:flex ${open ? 'w-60' : 'w-[4.5rem]'}`}>
        <div className="mb-4 flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-expanded={open}
            aria-label={open ? 'Recolher menu' : 'Abrir menu'}
            title={open ? 'Recolher menu' : 'Abrir menu'}
            className="grid size-11 shrink-0 place-items-center rounded-2xl text-muted hover:bg-raised hover:text-ink"
          >
            <PanelLeft size={22} aria-hidden />
          </button>
          {open && <p className="text-lg font-extrabold tracking-[-0.03em]">Meu Hub</p>}
        </div>
        <nav aria-label="Menu principal" className="flex flex-col gap-1">
          {sidebarLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              title={open ? undefined : label}
              className="flex min-h-11 items-center gap-3 rounded-2xl px-2.75 font-medium text-muted hover:text-ink aria-[current=page]:bg-soft aria-[current=page]:font-bold aria-[current=page]:text-accent"
            >
              <Icon size={22} aria-hidden className="shrink-0" />
              <span className={open ? '' : 'sr-only'}>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="screen screen-wide grid gap-3 [&:has(.notice)]:pt-5">
          <UpdateNotice />
          <BackupNotice />
        </div>
        <Outlet />
      </main>

      <nav
        aria-label="Menu principal"
        className="fixed inset-x-0 bottom-0 grid h-22.5 grid-cols-4 items-center rounded-t-[1.75rem] bg-surface px-3 pb-2 shadow-[0_-8px_30px_rgb(40_50_100/0.1)] md:hidden"
      >
        <BottomLink {...homeLink} current={pathname === '/'} />
        <BottomLink to={main.path} label={main.name} icon={main.icon} current={pathname.startsWith(main.path)} />
        <Link
          to={main.add.path}
          aria-label={main.add.label}
          className="button size-14.5 justify-self-center rounded-[1.375rem] bg-fill p-0 text-on-bright"
        >
          <Plus size={28} strokeWidth={2.75} aria-hidden />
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
      className="flex min-h-14 min-w-19 flex-col items-center justify-center gap-0.5 justify-self-center rounded-2xl text-[0.8125rem] font-medium text-muted aria-[current=page]:font-bold aria-[current=page]:text-accent"
    >
      <Icon size={24} aria-hidden />
      {label}
    </Link>
  )
}
