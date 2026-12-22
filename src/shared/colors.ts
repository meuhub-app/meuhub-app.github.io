export const colorNames = { blue: 'Azul', violet: 'Violeta', pink: 'Rosa', amber: 'Amarelo', cyan: 'Ciano', coral: 'Coral' }
export type Color = keyof typeof colorNames

/** Por extenso, para o Tailwind encontrar as classes. */
export const backgrounds: Record<Color, string> = {
  blue: 'bg-blue',
  violet: 'bg-violet',
  pink: 'bg-pink',
  amber: 'bg-amber',
  cyan: 'bg-cyan',
  coral: 'bg-coral',
}

const list = ['blue', 'violet', 'pink', 'amber', 'cyan'] as const

/** Sempre a mesma cor para o mesmo id. */
export function colorOf(id: string): Color {
  let sum = 0
  for (const letter of id) sum += letter.charCodeAt(0)
  return list[sum % list.length]
}
