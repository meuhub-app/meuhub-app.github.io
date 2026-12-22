import 'fake-indexeddb/auto'
import { strFromU8, unzipSync } from 'fflate'
import { beforeEach, expect, test, vi } from 'vitest'
import { db, newTask } from '../db/db.ts'
import { backupReminder, createBackup, markBackupDone, snoozeReminder } from './export.ts'

function at(time: string) {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(time) })
}

function addTask(title: string, deletedAt: string | null = null) {
  return db.tasks.add({ ...newTask(''), title, deletedAt, status: 'todo', completedAt: null })
}

beforeEach(async () => {
  await Promise.all([db.tasks.clear(), db.tombstones.clear(), db.device.clear()])
  at('2027-03-01T12:00:00.000Z')
})

test('o arquivo leva tudo: tarefas, lixeira, registros mínimos e aparência', async () => {
  await addTask('Ação às 8h “já” 🙂')
  await addTask('Na lixeira', '2027-02-20T12:00:00.000Z')
  await db.tombstones.add({ id: crypto.randomUUID(), deletedAt: '2027-01-01T12:00:00.000Z' })
  await db.device.add({ key: 'so-deste-aparelho', value: 'x' })
  vi.stubGlobal('localStorage', { getItem: (key: string) => ({ theme: 'light', accent: 'green' })[key] ?? null })

  const { name, bytes } = await createBackup()
  vi.unstubAllGlobals()

  expect(name).toMatch(/^meu-hub-2027-03-01-\d\dh\d\d\.zip$/)
  const files = unzipSync(bytes)
  const read = (file: string) => JSON.parse(strFromU8(files[file]))
  expect(Object.keys(files)).toEqual(['manifest.json', 'data.json'])
  expect(read('manifest.json')).toEqual({
    app: 'meu-hub',
    schemaVersion: 4,
    exportedAt: '2027-03-01T12:00:00.000Z',
    counts: { tasks: 2, lists: 0, items: 0, tombstones: 1 },
    sha256: expect.stringMatching(/^[0-9a-f]{64}$/),
  })
  expect(read('data.json')).toEqual({
    tasks: await db.tasks.toArray(),
    lists: [],
    items: [],
    tombstones: await db.tombstones.toArray(),
    preferences: { theme: 'light', accent: 'green' },
  })
})

test('sem tarefas, não há o que lembrar', async () => {
  expect(await backupReminder()).toBeNull()
})

test('lembra uma semana depois da primeira tarefa, se nunca houve backup', async () => {
  await addTask('Primeira')
  at('2027-03-08T11:59:59.000Z')
  expect(await backupReminder()).toBeNull()
  at('2027-03-08T12:00:00.000Z')
  expect(await backupReminder()).toEqual({ last: null })
})

test('fazer backup zera a contagem, e o lembrete volta em uma semana', async () => {
  await addTask('Primeira')
  at('2027-03-20T12:00:00.000Z')
  await markBackupDone()
  expect(await backupReminder()).toBeNull()
  at('2027-03-27T12:00:00.000Z')
  expect(await backupReminder()).toEqual({ last: '2027-03-20T12:00:00.000Z' })
})

test('"Agora não" adia o lembrete por um dia', async () => {
  await addTask('Primeira')
  at('2027-03-10T12:00:00.000Z')
  await snoozeReminder()
  expect(await backupReminder()).toBeNull()
  at('2027-03-11T12:00:00.000Z')
  expect(await backupReminder()).toEqual({ last: null })
})
