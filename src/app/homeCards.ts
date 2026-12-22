export const HOME_ORDER = 'home-order'
export const HOME_HIDDEN = 'home-hidden'
export const HOME_WIDE = 'home-wide'

/** Os que a pessoa já arrumou vêm na ordem dela; módulo novo entra no fim. */
export function inOrder<T extends { id: string }>(items: T[], order: string[]) {
  const place = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length)
  return items.toSorted((a, b) => place(a.id) - place(b.id))
}
