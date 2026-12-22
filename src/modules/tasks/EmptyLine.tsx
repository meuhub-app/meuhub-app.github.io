import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import './tasks.css'

/** Linha do dia vazia: a primeira cápsula já é o botão de adicionar. */
export function EmptyLine({ search = '', children }: { search?: string; children: string }) {
  return (
    <div className="mt-4">
      <Link to={{ pathname: '/tarefas/nova', search }} className="flex min-h-14 items-center gap-3.5 rounded-2xl text-lg font-semibold">
        <span className="grid size-11.5 shrink-0 place-items-center rounded-full bg-fill text-on-bright">
          <Plus size={24} strokeWidth={2.75} aria-hidden />
        </span>
        {children}
      </Link>
      <div aria-hidden className="ml-[1.3125rem] h-28 w-1 rounded-full bg-linear-to-b from-line to-transparent" />
    </div>
  )
}
