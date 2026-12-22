import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import './tasks.css'

/** Folha em branco: a primeira linha já é o botão de escrever. */
export function EmptySheet({ search = '', children }: { search?: string; children: string }) {
  return (
    <div className="sheet mt-3 -mx-5 md:mx-0">
      <Link
        to={{ pathname: '/tarefas/nova', search }}
        className="flex min-h-14 items-center border-b border-line pr-5 font-semibold text-accent -outline-offset-3!"
      >
        <span className="grid w-13 shrink-0 place-items-center">
          <Plus size={24} strokeWidth={2.5} aria-hidden />
        </span>
        <span className="px-3.5 py-3">{children}</span>
      </Link>
      {['opacity-80', 'opacity-50', 'opacity-25'].map((fade) => (
        <div key={fade} className={`h-14 border-b border-line ${fade}`} />
      ))}
    </div>
  )
}
