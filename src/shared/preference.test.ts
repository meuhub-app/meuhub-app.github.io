import { afterEach, expect, test, vi } from 'vitest'
import { readPreference, savePreference } from './preference.ts'

const themes = ['dark', 'light', 'system'] as const
afterEach(() => vi.unstubAllGlobals())

test('guarda e lê a escolha', () => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  })
  expect(readPreference('theme', themes, 'dark')).toBe('dark')
  savePreference('theme', 'light')
  expect(readPreference('theme', themes, 'dark')).toBe('light')
  savePreference('theme', 'valor antigo que não existe mais')
  expect(readPreference('theme', themes, 'dark')).toBe('dark')
})

test('armazenamento bloqueado não derruba o app', () => {
  const blocked = () => {
    throw new Error('bloqueado')
  }
  vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked })
  expect(readPreference('theme', themes, 'dark')).toBe('dark')
  expect(() => savePreference('theme', 'light')).not.toThrow()
})
