import type { ReactNode } from 'react'
import { periodOf } from './period.ts'

const skies = {
  morning: { from: '#ffc36b', to: '#ffe2d6', hills: ['#8fdcb9', '#2cc592'], cloud: '#fff', light: { y: 58, fill: '#fff6df' } },
  afternoon: { from: '#6fa0ff', to: '#cfeefb', hills: ['#8fdcb9', '#2cc592'], cloud: '#fff', light: { y: 34, fill: '#ffd76e' } },
  evening: { from: '#ff8a6b', to: '#ffd0a6', hills: ['#a58cff', '#6d50d8'], cloud: '#ffe6e2', light: { y: 84, fill: '#fff0c2' } },
  night: { from: '#171b3d', to: '#3b3a86', hills: ['#2a2f63', '#1d2148'], cloud: '#4a4d95', light: { y: 38, fill: '#fff6df' } },
}

/** A paisagem do Início acompanha a hora do dia. O bicho e o texto ficam por cima. */
export function Sky({ hour, scene, children }: { hour: number; scene: ReactNode; children: ReactNode }) {
  const period = periodOf(hour)
  const { from, to, hills, cloud, light } = skies[period]
  return (
    <div
      className={`relative z-1 flex min-h-62 flex-col overflow-hidden rounded-[1.75rem] p-5 md:min-h-68 md:p-8 ${period === 'night' ? '[--color-ink:#fff] [--color-muted:#dfe3ff] [--color-page:#1a1d2e]' : 'on-bright'} text-ink`}
      style={{ background: `linear-gradient(${from}, ${to})` }}
    >
      <svg aria-hidden viewBox="0 0 800 270" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 -z-1 size-full">
        <circle cx="700" cy={light.y} r="30" fill={light.fill} />
        {period === 'night' && (
          <>
            <circle cx="687" cy={light.y - 7} r="26" fill={from} />
            {[[420, 40], [500, 92], [560, 30], [612, 108], [760, 96], [350, 100], [640, 24]].map(([x, y], i) => (
              <circle key={x} cx={x} cy={y} r={i % 2 ? 2 : 3} fill="#fff" />
            ))}
          </>
        )}
        <g fill={cloud} opacity={period === 'night' ? 0.6 : 0.9}>
          <path className="max-md:hidden" d="M520 78a17 17 0 0 1 32-8 13 13 0 0 1 24 8 10 10 0 0 1 0 20h-54a10 10 0 0 1-2-20z" />
          <path d="M610 142a11 11 0 0 1 21-5 9 9 0 0 1 16 5 7 7 0 0 1 0 14h-36a7 7 0 0 1-1-14z" />
        </g>
        <path d="M0 220C120 170 260 190 400 214S660 168 800 196V270H0z" fill={hills[0]} />
        <path d="M0 250C160 214 330 240 470 240S690 216 800 232V270H0z" fill={hills[1]} />
      </svg>
      {children}
      <div className="absolute right-4 bottom-2 -z-1 md:right-12 md:bottom-3">{scene}</div>
    </div>
  )
}
