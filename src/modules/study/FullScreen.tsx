import { X } from '../../shared/icons.tsx'
import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { backgrounds, type Color } from '../../shared/colors.ts'

/** Tela inteira de uma cor, sem menu, para uma coisa de cada vez. */
export function FullScreen({ color, back, note, children }: { color: Color | 'done'; back: string; note?: string; children: ReactNode }) {
  const { key } = useLocation()
  const navigate = useNavigate()
  return (
    <main className={`on-bright min-h-dvh ${color === 'done' ? 'bg-done' : backgrounds[color]}`}>
      <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-5 pt-4 pb-8">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <button type="button" onClick={() => (key === 'default' ? navigate(back, { replace: true }) : navigate(-1))} className="button pr-5 pl-3.5">
            <X size={20} aria-hidden />
            Sair
          </button>
          {note && <p className="font-semibold">{note}</p>}
        </div>
        {children}
      </div>
    </main>
  )
}
