import { Star } from 'lucide-react'

export function Favorite({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" aria-pressed={on} aria-label="Favorito" title="Favorito" onClick={() => onChange(!on)} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-raised">
      <Star size={22} fill={on ? 'currentColor' : 'none'} aria-hidden />
    </button>
  )
}
