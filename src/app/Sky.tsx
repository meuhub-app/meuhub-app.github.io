import type { ReactNode } from 'react'
import afternoon from './art/ceu-tarde.webp'
import evening from './art/ceu-fim-de-tarde.webp'
import morning from './art/ceu-manha.webp'
import night from './art/ceu-noite.webp'
import { periodOf } from './period.ts'

const skies = {
  morning: { image: morning, color: '#fcd3b6' },
  afternoon: { image: afternoon, color: '#82def9' },
  evening: { image: evening, color: '#f4797c' },
  night: { image: night, color: '#031235' },
}

/** A paisagem do Início acompanha a hora do dia. O bicho e o texto ficam por cima. */
export function Sky({ hour, scene, children }: { hour: number; scene: ReactNode; children: ReactNode }) {
  const period = periodOf(hour)
  const { image, color } = skies[period]
  return (
    <div
      className={`relative z-1 flex min-h-62 flex-col overflow-hidden rounded-[1.75rem] p-5 md:min-h-68 md:p-8 ${period === 'night' ? '[--color-ink:#fff] [--color-muted:#dfe3ff] [--color-page:#1a1d2e]' : 'on-bright'} text-ink`}
      style={{ background: color }}
    >
      <img src={image} alt="" draggable={false} className="absolute inset-0 -z-1 size-full object-cover object-right-bottom" />
      {children}
      <div className="absolute right-4 bottom-2 -z-1 md:right-12 md:bottom-3">{scene}</div>
    </div>
  )
}
