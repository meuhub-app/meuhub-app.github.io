import { beforeEach, expect, test, vi } from 'vitest'
import { askReset, checkPin, hasPin, isPin, PIN, removePin, RESET_WAIT, resetTime, savePin } from './pin.ts'

const stored = new Map<string, string>()
beforeEach(() => {
  stored.clear()
  vi.stubGlobal('localStorage', { getItem: (key: string) => stored.get(key) ?? null, setItem: (key: string, value: string) => stored.set(key, value) })
})

test('guarda o PIN embaralhado, e confere', async () => {
  expect(hasPin()).toBe(false)
  await savePin('4821')
  expect(stored.get(PIN)).not.toContain('4821')
  expect([await checkPin('4821'), await checkPin('4822'), await checkPin('')]).toEqual([true, false, false])
  removePin()
  expect(hasPin()).toBe(false)
})

test('só números, de 4 a 8', async () => {
  expect(['123', '1234', '12345678', '123456789', '12a4'].map(isPin)).toEqual([false, true, true, false, false])
  await expect(savePin('12')).rejects.toThrow()
})

test('PIN esquecido: a espera continua mesmo fechando o app', () => {
  expect(resetTime()).toBeNull()
  askReset(1000)
  expect(resetTime()).toBe(1000 + RESET_WAIT)
  removePin()
  expect(resetTime()).toBeNull()
})
