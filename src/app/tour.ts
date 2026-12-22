import { db } from '../shared/db/db.ts'

export const TOUR = 'tour'

/** Primeiro uso: ainda não há nada guardado. */
export async function isNew() {
  return (await db.tasks.count()) === 0 && (await db.items.count()) === 0
}
