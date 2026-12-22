import { differenceInCalendarDays, parseISO } from 'date-fns'
import { plusDays } from '../../shared/dates.ts'
import type { Item } from '../../shared/db/items.ts'

export type Card = Item<'card'>
type Memory = Pick<Card, 'interval' | 'ease' | 'reps' | 'due'>

export const answers = { again: 'Errei', hard: 'Difícil', good: 'Bom', easy: 'Fácil' }
export type Answer = keyof typeof answers

export const newMemory = (today: string): Memory => ({ due: today, interval: 0, ease: 2.5, reps: 0 })
const MIN_EASE = 1.3
const MAX_INTERVAL = 3650
/** Sem isto, 2,5 - 0,15 - 0,2 viraria 2,1500000000000004. */
const round2 = (value: number) => Math.round(value * 100) / 100

/** Variante do SM-2 do SPEC 7.3. O intervalo usa a facilidade atual, que só depois muda. */
export function review({ interval, ease, reps }: Memory, answer: Answer, today: string): Memory {
  // Cartão novo ou recém-errado não perde facilidade: a perda já aconteceu no erro.
  if (answer === 'again') return { due: today, interval: 0, ease: reps > 0 ? Math.max(MIN_EASE, round2(ease - 0.2)) : ease, reps: 0 }
  if (reps === 0) return after(answer === 'easy' ? 4 : 1, ease, 1, today)
  const good = reps === 1 ? 6 : Math.round(interval * ease)
  const next = answer === 'hard' ? Math.round(interval * 1.2) : answer === 'good' ? good : Math.max(good + 1, Math.round(interval * ease * 1.3))
  const change = { hard: -0.15, good: 0, easy: 0.15 }[answer]
  return after(Math.max(1, next), Math.max(MIN_EASE, round2(ease + change)), reps + 1, today)
}

function after(interval: number, ease: number, reps: number, today: string): Memory {
  const days = Math.min(interval, MAX_INTERVAL)
  return { due: plusDays(today, days), interval: days, ease, reps }
}

/** Quando o cartão volta: "nesta sessão", "1 dia", "3 meses". */
export function returnsIn(memory: Memory, today: string) {
  const days = differenceInCalendarDays(parseISO(memory.due), parseISO(today))
  if (days <= 0) return 'nesta sessão'
  if (days < 45) return days === 1 ? '1 dia' : `${days} dias`
  const months = Math.round(days / 30)
  return months < 24 ? `${months} meses` : `${Math.round(days / 365)} anos`
}

export const isDue = (card: Card, today: string) => card.due <= today
