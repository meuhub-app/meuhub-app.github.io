import { Ellipsis, House, PanelLeft, Plus, type LucideIcon } from 'lucide-react'
import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router'
import { readPreference, savePreference } from '../shared/preference.ts'
import { BackupNotice } from './BackupNotice.tsx'
import { appLinks } from './links.ts'
import { modules } from './modules.ts'
import { RemindersNotice } from './RemindersNotice.tsx'
import { useModules } from './useModules.ts'
import { UpdateNotice } from './UpdateNotice.tsx'

const homeLink = { to: '/', label: 'Início', icon: House }
const [main] = modules
const addPath = main.adds![0].path

/** Ctrl+K busca. Tecla N: o mesmo que o botão "+", mas não enquanto se digita nem com uma janela aberta. */
function useShortcuts() {
  const navigate = useNavigate()
  useEffect(() => {
    function press(event: KeyboardEvent) {
      const { key, ctrlKey, altKey, metaKey, repeat, target } = event
      if (key.toLowerCase() === 'k' && (ctrlKey || metaKey) && !document.querySelector('dialog[open]')) {
        event.preventDefault()
        return navigate('/busca')
      }
      if (key.toLowerCase() !== 'n' || ctrlKey || altKey || metaKey || repeat) return
      if ((target as Element).closest('input:not([type=checkbox]), textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return
      event.preventDefault()
      navigate(addPath)
    }
    document.addEventListener('keydown', press)
    return () => document.removeEventListener('keydown', press)
  }, [navigate])
}

export function Layout() {
  const [sidebar, setSidebar] = useState(() => readPreference('sidebar', ['open', 'closed'], 'open'))
  const open = sidebar === 'open'
  const { pathname } = useLocation()
  const navigation = useNavigationType()
  const active = useModules()
  const sidebarLinks = [homeLink, ...active.map(({ path, name, icon }) => ({ to: path, label: name, icon })), ...appLinks]
  // O quarto lugar da barra do celular: Estudo, ou o primeiro módulo ligado depois de Tarefas.
  const second = active.find(({ id }) => id === 'study') ?? active[1]

  useShortcuts()

  useLayoutEffect(() => {
    // Tela nova começa no topo. No "voltar", o navegador devolve a altura em que a pessoa estava.
    if (navigation !== 'POP') scrollTo(0, 0)
    // Só a troca de tela conta: abrir uma janela muda o endereço, mas não a tela.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  function toggleSidebar() {
    const next = open ? 'closed' : 'open'
    setSidebar(next)
    savePreference('sidebar', next)
  }

  return (
    <div className="flex min-h-dvh">
      <aside className={`sticky top-0 hidden h-dvh shrink-0 flex-col gap-1 bg-surface pt-3.5 md:flex ${open ? 'w-60' : 'w-[4.5rem]'}`}>
        <div className="mb-2 flex items-center gap-1.5 px-3.5">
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
        <nav aria-label="Menu principal" className="flex min-h-0 flex-col gap-1 overflow-y-auto px-3.5 pt-1.5 pb-3.5 [scrollbar-width:thin]">
          {sidebarLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              title={open ? undefined : label}
              className="flex min-h-11 shrink-0 items-center gap-3 rounded-2xl px-2.75 font-medium text-muted hover:text-ink aria-[current=page]:bg-soft aria-[current=page]:font-bold aria-[current=page]:text-accent"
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
          <RemindersNotice modules={active} />
        </div>
        {/* As telas de adicionar mostram também o que os outros módulos criam. */}
        <Outlet context={active} />
      </main>

      <nav
        aria-label="Menu principal"
        className="fixed inset-x-0 bottom-0 z-2 grid h-22.5 grid-cols-5 items-center rounded-t-[1.75rem] bg-surface px-2 pb-2 shadow-[0_-8px_30px_rgb(40_50_100/0.1)] md:hidden"
      >
        <BottomLink {...homeLink} current={pathname === '/'} />
        <BottomLink to={main.path} label={main.name} icon={main.icon} current={pathname.startsWith(main.path)} />
        <Link
          to={addPath}
          aria-label="Adicionar"
          className="button size-14.5 justify-self-center rounded-[1.375rem] bg-fill p-0 text-on-bright"
        >
          <Plus size={28} strokeWidth={2.75} aria-hidden />
        </Link>
        {second && <BottomLink to={second.path} label={second.name} icon={second.icon} current={pathname.startsWith(second.path)} />}
        <BottomLink
          to="/mais"
          label="Mais"
          icon={Ellipsis}
          current={pathname !== '/' && ![main, second].some((module) => module && pathname.startsWith(module.path))}
        />
      </nav>
    </div>
  )
}

function BottomLink({ to, label, icon: Icon, current }: { to: string; label: string; icon: LucideIcon; current: boolean }) {
  return (
    <Link
      to={to}
      aria-current={current ? 'page' : undefined}
      className="flex min-h-14 min-w-15 flex-col items-center justify-center gap-0.5 justify-self-center rounded-2xl text-[0.75rem] font-medium text-muted aria-[current=page]:font-bold aria-[current=page]:text-accent"
    >
      <Icon size={24} aria-hidden />
      {label}
    </Link>
  )
}
