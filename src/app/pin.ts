import { sha256 } from '../shared/ids.ts'
import { readStored, savePreference, saveStoredList } from '../shared/preference.ts'

/** Guardado neste aparelho, embaralhado. O PIN só esconde a tela: os dados não são criptografados. */
export const PIN = 'pin'
const RESET = 'pin-reset'
/** Quanto esperar para tirar um PIN esquecido. */
export const RESET_WAIT = 5 * 60 * 1000
/** Tempo fora do app para trancar de novo. */
export const AWAY_LIMIT = 5 * 60 * 1000

const scramble = (pin: string, salt: string) => sha256(new TextEncoder().encode(`${salt} ${pin}`))
export const isPin = (text: string) => /^\d{4,8}$/.test(text)
export const hasPin = () => Boolean(readStored(PIN))

export async function savePin(pin: string) {
  if (!isPin(pin)) throw new Error('O PIN precisa ter de 4 a 8 números')
  const salt = crypto.randomUUID()
  saveStoredList(PIN, [salt, await scramble(pin, salt)])
}

export async function checkPin(pin: string) {
  const [salt, hash] = (readStored(PIN) ?? '').split(' ')
  return hash === (await scramble(pin, salt))
}

export function removePin() {
  saveStoredList(PIN, [])
  savePreference(RESET, '')
}

/** Quando a espera acaba. Fica guardada: fechar o app não recomeça a contagem. Nulo se ninguém pediu. */
export function resetTime() {
  const start = Number(readStored(RESET))
  return start ? start + RESET_WAIT : null
}
export const askReset = (now = Date.now()) => savePreference(RESET, String(now))
export const cancelReset = () => savePreference(RESET, '')
