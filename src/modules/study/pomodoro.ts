import { derivedId } from '../../shared/ids.ts'
import { dayOf } from '../../shared/dates.ts'
import { db } from '../../shared/db/db.ts'
import { putItem } from '../../shared/db/items.ts'
import { readStored, savePreference } from '../../shared/preference.ts'

export const pomodoroDefaults = { focus: 25, short: 5, long: 15, rounds: 4, perDay: 2, sound: true }
export type PomodoroSettings = typeof pomodoroDefaults
export const SETTINGS_KEY = 'study'

export type Phase = 'focus' | 'short' | 'long'
export interface Timer {
  phase: Phase
  /** Momento do começo, ou zero enquanto não começou. Tudo é calculado a partir dele: fechar o app não atrapalha a contagem. */
  start: number
  minutes: number
  subject: string | null
  /** Quantos focos já terminaram neste ciclo. */
  round: number
  pausedAt: number | null
  /** Tempo parado até agora, em milissegundos. */
  paused: number
}

const KEY = 'pomodoro'

/** O relógio guardado neste aparelho. Nulo se nunca foi usado. */
export function readTimer(): Timer | null {
  try {
    const timer = JSON.parse(readStored(KEY) || 'null') as Timer | null
    return timer && Number.isFinite(timer.start) && timer.minutes > 0 ? timer : null
  } catch {
    return null
  }
}

export const saveTimer = (timer: Timer) => savePreference(KEY, JSON.stringify(timer))

export const ready = (phase: Phase, round: number, subject: string | null, settings: PomodoroSettings): Timer => ({ phase, start: 0, minutes: settings[phase], subject, round, pausedAt: null, paused: 0 })

/** Milissegundos que faltam. Zero ou menos: acabou. */
export function remaining({ start, minutes, pausedAt, paused }: Timer, now: number) {
  return start + minutes * 60_000 + paused - (pausedAt ?? now)
}

export function pause(timer: Timer, now: number): Timer {
  return timer.pausedAt === null ? { ...timer, pausedAt: now } : { ...timer, paused: timer.paused + now - timer.pausedAt, pausedAt: null }
}

export function nextPhase({ phase, round }: Pick<Timer, 'phase' | 'round'>, settings: Pick<PomodoroSettings, 'rounds'>): { phase: Phase; round: number } {
  if (phase !== 'focus') return { phase: 'focus', round: phase === 'long' ? 0 : round }
  const done = round + 1
  return { phase: done >= settings.rounds ? 'long' : 'short', round: done }
}

/** Guarda o tempo estudado. O id vem do começo: conferir duas vezes, ou em duas abas, não conta em dobro. */
export async function recordFocus(timer: Timer, now: number) {
  if (timer.phase !== 'focus') return 0
  const minutes = Math.min(timer.minutes, Math.floor((timer.minutes * 60_000 - remaining(timer, now)) / 60_000))
  if (minutes < 1) return 0
  const id = await derivedId(`pomodoro ${timer.start}`)
  // Se a pessoa já excluiu este registro, ele não volta.
  if (await db.items.get(id)) return minutes
  const start = new Date(timer.start)
  await putItem(id, 'session', { day: dayOf(start), start: start.toISOString(), minutes, type: 'focus' }, timer.subject)
  return minutes
}

/** Se o tempo acabou, guarda o foco e devolve a próxima fase, parada. Nulo se ainda falta. */
export async function settle(timer: Timer, settings: PomodoroSettings, now: number) {
  if (!timer.start || remaining(timer, now) > 0) return null
  await recordFocus(timer, now)
  const { phase, round } = nextPhase(timer, settings)
  return ready(phase, round, timer.subject, settings)
}
