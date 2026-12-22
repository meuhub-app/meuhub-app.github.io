import type { ReactNode } from 'react'
import type { Species } from './rules.ts'

const INK = '#1a1d2e'
const sizes = [0.66, 0.84, 1]

/** Os bichos, desenhados para este app. `stage`: 0 filhote, 1 jovem, 2 adulto. */
export function PetArt({ species, stage, className }: { species: Species; stage: number; className?: string }) {
  const { body, head, headAt, adult } = drawings[species]
  const [x, y] = headAt
  // Filhote tem a cabeça grande para o corpo.
  const headSize = [1.24, 1.08, 1][stage]
  return (
    <svg aria-hidden viewBox="0 0 170 176" className={className}>
      <ellipse cx="85" cy="170" rx={62 * sizes[stage]} ry="6" fill="rgb(26 29 46 / 18%)" />
      <g transform={`translate(85 170) scale(${sizes[stage]}) translate(-85 -170)`}>
        {body}
        <g transform={`translate(${x} ${y + (headSize - 1) * 14}) scale(${headSize})`}>
          {head}
          {stage === 2 && adult}
        </g>
      </g>
    </svg>
  )
}

const line = (d: string, color = INK, width = 3.5) => <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
const eyes = (gap: number, y = 0, size = 5) => (
  <>
    <circle cx={-gap} cy={y} r={size} fill={INK} />
    <circle cx={gap} cy={y} r={size} fill={INK} />
    <circle cx={-gap + 1.6} cy={y - 1.8} r={size / 3} fill="#fff" />
    <circle cx={gap + 1.6} cy={y - 1.8} r={size / 3} fill="#fff" />
  </>
)
const cheeks = (gap: number, y: number) => (
  <g fill="#ff7db4" opacity="0.7">
    <ellipse cx={-gap} cy={y} rx="5.5" ry="3.5" />
    <ellipse cx={gap} cy={y} rx="5.5" ry="3.5" />
  </g>
)

/** A cabeça é desenhada em volta do ponto 0,0 e colocada em `headAt`. */
const drawings: Record<Species, { body: ReactNode; head: ReactNode; headAt: [number, number]; adult: ReactNode }> = {
  cat: {
    headAt: [80, 72],
    body: (
      <>
        {line('M112 158c30 4 40-20 26-36-6-8-2-18 6-18', '#f0922b', 13)}
        <path d="M46 170c-6-44 8-78 34-78s40 34 34 78z" fill="#ffab45" />
        <ellipse cx="80" cy="146" rx="18" ry="24" fill="#fff3dd" />
        <ellipse cx="62" cy="166" rx="13" ry="7" fill="#fff3dd" />
        <ellipse cx="98" cy="166" rx="13" ry="7" fill="#fff3dd" />
        {line('M106 120l8-2M108 132l8 0', '#e07f1c', 4)}
      </>
    ),
    head: (
      <>
        <path d="M-36-8l-2-34q0-6 6-3l22 17zM36-8l2-34q0-6-6-3l-22 17z" fill="#ffab45" />
        <path d="M-32-18l-1-15 13 10zM32-18l1-15-13 10z" fill="#ff7db4" />
        <ellipse rx="40" ry="33" fill="#ffab45" />
        <ellipse cy="14" rx="20" ry="14" fill="#fff3dd" />
        {line('M0-31v12M-12-30l3 9M12-30l-3 9', '#e07f1c', 4.5)}
        {eyes(18, -1, 5.5)}
        <path d="M-5 7h10l-5 6z" fill="#e0609a" />
        {line('M0 13q-1 6-8 5M0 13q1 6 8 5', INK, 3)}
        {line('M-26 12l-16-3M-26 17l-15 3M26 12l16-3M26 17l15 3', INK, 2)}
        {cheeks(27, 9)}
      </>
    ),
    adult: (
      <>
        {line('M-24 30q24 12 48 0', '#5b8dff', 9)}
        <circle cy="40" r="7" fill="#ffd76e" stroke={INK} strokeWidth="2" />
      </>
    ),
  },
  dog: {
    headAt: [82, 72],
    body: (
      <>
        {line('M116 150c18-2 26-14 24-28', '#a9683d', 13)}
        <path d="M46 170c-6-44 8-78 36-78s42 34 36 78z" fill="#c98a5b" />
        <path d="M64 100q18 10 36 0c4 30 0 52-18 60-18-8-22-30-18-60z" fill="#fff" />
        <ellipse cx="63" cy="166" rx="14" ry="7" fill="#fff" />
        <ellipse cx="101" cy="166" rx="14" ry="7" fill="#fff" />
      </>
    ),
    head: (
      <>
        <ellipse rx="38" ry="34" fill="#c98a5b" />
        <path d="M-2-34C22-36 40-20 37 4 26 16 8 8 4-6 1-16-2-26-2-34z" fill="#fff" />
        <path d="M-28-26c-18-4-28 12-26 34 1 16 14 20 20 8 5-10 6-24 6-42zM28-26c18-4 28 12 26 34-1 16-14 20-20 8-5-10-6-24-6-42z" fill="#7d4a2a" />
        <ellipse cy="13" rx="20" ry="15" fill="#fff" />
        {eyes(16, -5, 5.5)}
        <ellipse cy="6" rx="8" ry="5.5" fill={INK} />
        <path d="M-6 18h12v7a6 6 0 0 1-12 0z" fill="#ff7a6b" />
        {line('M0 11v6M-11 15q5 6 11 2 6 4 11-2', INK, 3)}
      </>
    ),
    adult: (
      <>
        {line('M-24 31q24 12 48 0', '#ff5b4d', 9)}
        <circle cy="41" r="7" fill="#ffd76e" stroke={INK} strokeWidth="2" />
      </>
    ),
  },
  capybara: {
    headAt: [62, 86],
    body: (
      <>
        <path d="M44 168v-20h20v20a4 4 0 0 1-4 4H48a4 4 0 0 1-4-4zM112 168v-20h20v20a4 4 0 0 1-4 4h-12a4 4 0 0 1-4-4z" fill="#8a5a38" />
        <path d="M34 126c0-28 24-40 60-40 36 0 56 20 56 46 0 24-18 34-56 34s-60-12-60-40z" fill="#b9825a" />
        <path d="M62 156c22 8 46 8 68 0-4 9-18 12-36 12s-28-4-32-12z" fill="#d6a47e" />
      </>
    ),
    head: (
      <>
        <circle cx="-14" cy="-30" r="9" fill="#8a5a38" />
        <circle cx="26" cy="-28" r="9" fill="#8a5a38" />
        <rect x="-40" y="-32" width="78" height="66" rx="28" fill="#b9825a" />
        <rect x="-44" y="-4" width="44" height="38" rx="17" fill="#9c6a45" />
        <ellipse cx="-31" cy="6" rx="4" ry="3" fill={INK} />
        <ellipse cx="-14" cy="6" rx="4" ry="3" fill={INK} />
        {line('M-31 21q8 6 17 0', INK, 3)}
        {line('M-20-13h11M12-13h11', INK, 5)}
        <ellipse cx="17" cy="2" rx="6" ry="4" fill="#ff7db4" opacity="0.7" />
      </>
    ),
    adult: (
      <>
        <circle cx="4" cy="-43" r="13" fill="#ff9a3d" />
        <path d="M4-55c3-7 11-9 16-6-2 6-9 9-16 6z" fill="#157a58" />
      </>
    ),
  },
  dragon: {
    headAt: [80, 70],
    body: (
      <>
        <path d="M54 112C30 84 14 84 4 92c10 4 8 14 6 20 10-2 14 6 14 12 8-4 20 0 28 6zM106 112c24-28 40-28 50-20-10 4-8 14-6 20-10-2-14 6-14 12-8-4-20 0-28 6z" fill="#a58cff" />
        <path d="M108 164c30 6 48-8 44-26 6 2 10-2 8-10-10-2-20 2-20 12 0 8-12 10-32 6z" fill="#1fa578" />
        <path d="M46 170c-6-44 8-78 34-78s40 34 34 78z" fill="#2cc592" />
        <path d="M62 170c-4-34 4-60 18-60s22 26 18 60z" fill="#ffe2a8" />
        {line('M64 134h32M62 148h36M62 160h36', '#ffc36b', 3.5)}
        <ellipse cx="60" cy="166" rx="14" ry="7" fill="#1fa578" />
        <ellipse cx="100" cy="166" rx="14" ry="7" fill="#1fa578" />
      </>
    ),
    head: (
      <>
        <path d="M-26-22c-8-8-8-20-2-28 8 6 12 14 14 22zM26-22c8-8 8-20 2-28-8 6-12 14-14 22z" fill="#ffb52e" />
        <path d="M-8-30L0-46l8 16z" fill="#a58cff" />
        <ellipse rx="38" ry="32" fill="#2cc592" />
        <ellipse cy="14" rx="26" ry="15" fill="#72e0b7" />
        {eyes(17, -5, 6)}
        <circle cx="-7" cy="9" r="2.5" fill={INK} />
        <circle cx="7" cy="9" r="2.5" fill={INK} />
        {line('M-12 18q12 9 24 0', INK, 3)}
        <path d="M-9 20l3 6 3-4zM9 20l-3 6-3-4z" fill="#fff" />
        {cheeks(29, 6)}
      </>
    ),
    adult: <path d="M-17-30l-4-20 11 8L0-56l10 14 11-8-4 20z" fill="#ffd76e" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />,
  },
}
