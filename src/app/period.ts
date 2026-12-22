/** A parte do dia, para a cor do céu. */
export function periodOf(hour: number) {
  if (hour < 5 || hour >= 19) return 'night'
  if (hour < 12) return 'morning'
  return hour < 17 ? 'afternoon' : 'evening'
}
