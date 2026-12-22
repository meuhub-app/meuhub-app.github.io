import 'fake-indexeddb/auto'
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { db, newRecord, newTask, type Task } from '../db/db.ts'
import { purgeTrash } from '../db/trash.ts'
import { createItem, type Fields, type Kind } from '../db/items.ts'
import { samples } from '../db/samples.ts'
import { createBackup, readAllData } from './export.ts'
import { mergeBackup, readBackup, replaceWithBackup, restoreSnapshot } from './import.ts'

async function fill() {
  await db.tasks.bulkAdd([
    { ...newTask(''), title: 'Ação às 8h “já” 🙂', status: 'done', completedAt: '2026-12-22T10:00:00.000Z', tags: ['a'], favorite: true },
    { ...newTask(''), title: 'Na lixeira', deletedAt: '2026-12-20T10:00:00.000Z', status: 'todo', completedAt: null },
  ])
  await db.tasks.add(
    newTask('Completa', {
      description: 'Linha 1\nLinha 2',
      dueDate: '2028-02-29',
      dueTime: '14:00',
      priority: 'high',
      subtasks: [{ id: crypto.randomUUID(), title: 'Parte', done: true }],
      repeat: { unit: 'week', every: 2, weekdays: [1, 5], anchor: '2028-02-29' },
    }),
  )
  await db.lists.add({ ...newRecord(), name: 'Escola' })
  for (const [kind, values] of Object.entries(samples)) await createItem(kind as Kind, values as Fields[Kind])
  await db.tombstones.add({ id: crypto.randomUUID(), deletedAt: '2026-11-01T10:00:00.000Z' })
}
const clear = () =>
  Promise.all([db.tasks, db.lists, db.items, db.files, db.tombstones, db.snapshots].map((table) => (table as typeof db.tasks).clear()))

/** Muda um arquivo de dentro do backup, para simular estragos. */
async function changed(file: 'manifest.json' | 'data.json', change: (content: any) => void) {
  const files = unzipSync((await createBackup()).bytes)
  const content = JSON.parse(strFromU8(files[file]))
  change(content)
  if (file === 'data.json') {
    const manifest = JSON.parse(strFromU8(files['manifest.json']))
    delete manifest.sha256
    files['manifest.json'] = strToU8(JSON.stringify(manifest))
  }
  return zipSync({ ...files, [file]: strToU8(JSON.stringify(content)) })
}

beforeEach(clear)
afterEach(() => vi.restoreAllMocks())

test('exportar, apagar tudo, importar: fica igual', async () => {
  await fill()
  const before = await readAllData()
  const { bytes } = await createBackup()
  await clear()
  await replaceWithBackup((await readBackup(bytes)).data)
  expect(await readAllData()).toEqual(before)

  await clear()
  await mergeBackup((await readBackup(bytes)).data)
  expect(await readAllData()).toEqual(before)
})

test('os anexos vão no backup, voltam iguais, e sobrevivem ao "voltar atrás"', async () => {
  const { id } = await createItem('file', samples.file)
  const file = { id, bytes: new Uint8Array([1, 2, 255]) }
  await db.files.add(file)
  const backup = await readBackup((await createBackup()).bytes)
  await clear()
  await replaceWithBackup(backup.data, backup.files)
  expect(await db.files.toArray()).toEqual([file])

  await replaceWithBackup({ tasks: [], lists: [], items: [], tombstones: [] })
  await purgeTrash()
  expect(await db.files.count()).toBe(1) // A cópia interna ainda usa o anexo.
  await db.snapshots.clear()
  await purgeTrash()
  expect(await db.files.count()).toBe(0)
})

test('backup da versão 3 é aceito, com os campos novos vazios', async () => {
  const { projectId: _p, column: _c, ...old } = newTask('Da versão 3', { listId: crypto.randomUUID() })
  const content = strToU8(JSON.stringify({ tasks: [old], lists: [], tombstones: [], preferences: { theme: null, accent: null } }))
  const manifest = { app: 'meu-hub', schemaVersion: 3, exportedAt: old.createdAt, counts: { tasks: 1, lists: 0, tombstones: 0 } }
  const { data } = await readBackup(zipSync({ 'manifest.json': strToU8(JSON.stringify(manifest)), 'data.json': content }))
  expect(data).toEqual({ tasks: [{ ...old, projectId: null, column: null }], lists: [], items: [], tombstones: [] })
})

test('substituir troca tudo, e dá para voltar atrás nos dois sentidos', async () => {
  await fill()
  const { bytes } = await createBackup()
  const old = await readAllData()
  await clear()
  await db.tasks.add({ ...newTask(''), title: 'Só daqui', status: 'todo', completedAt: null })
  const mine = await readAllData()

  await replaceWithBackup((await readBackup(bytes)).data)
  expect(await readAllData()).toEqual(old)
  const [copy] = await db.snapshots.toArray()
  expect(copy).toMatchObject({ reason: 'import', data: mine })

  await restoreSnapshot(copy.id)
  expect(await readAllData()).toEqual(mine)
  const last = (await db.snapshots.toArray()).at(-1)!
  await restoreSnapshot(last.id)
  expect(await readAllData()).toEqual(old)
})

test('ficam só as 3 cópias internas mais novas', async () => {
  for (let i = 0; i < 5; i++) await mergeBackup({ tasks: [], lists: [], items: [], tombstones: [] })
  expect((await db.snapshots.toArray()).length).toBe(3)
})

test('cópia feita na versão 1 do banco também volta', async () => {
  const old = { ...newRecord(), title: 'Da versão 1', status: 'todo', completedAt: null }
  const id = await db.snapshots.add({ createdAt: new Date().toISOString(), reason: 'migration', schemaVersion: 1, data: { tasks: [old as Task] } })
  await restoreSnapshot(id)
  expect(await readAllData()).toEqual({ tasks: [newTask('', old as Task)], lists: [], items: [], tombstones: [] })
})

test.each([
  ['mesclar', mergeBackup],
  ['substituir', replaceWithBackup],
])('%s: se falhar no meio, o banco fica como estava', async (_name, run) => {
  await fill()
  const { data } = await readBackup((await createBackup()).bytes)
  await clear()
  await db.tasks.add({ ...newTask(''), title: 'Não pode sumir', status: 'todo', completedAt: null })
  const before = await readAllData()
  vi.spyOn(db.tombstones, 'bulkPut').mockRejectedValue(new Error('falha simulada'))
  await expect(run(data)).rejects.toThrow('falha simulada')
  expect(await readAllData()).toEqual(before)
  expect(await db.snapshots.count()).toBe(0)
})

test('recusa o que não é um backup', async () => {
  await expect(readBackup(strToU8('oi'))).rejects.toThrow('não é um backup do Meu Hub')
  await expect(readBackup(zipSync({ 'foto.txt': strToU8('oi') }))).rejects.toThrow('não é um backup do Meu Hub')
  await expect(readBackup(await changed('manifest.json', (m) => (m.app = 'outro')))).rejects.toThrow('não é um backup do Meu Hub')
})

test('recusa backup de versão mais nova, explicando', async () => {
  await expect(readBackup(await changed('manifest.json', (m) => (m.schemaVersion = 99)))).rejects.toThrow('versão mais nova')
})

test.each<[string, 'manifest.json' | 'data.json', (content: any) => void]>([
  ['conteúdo diferente do que foi exportado', 'manifest.json', (m) => (m.sha256 = '0'.repeat(64))],
  ['contagem errada', 'manifest.json', (m) => m.counts.tasks++],
  ['título vazio', 'data.json', (d) => (d.tasks[0].title = ' ')],
  ['campo faltando', 'data.json', (d) => delete d.tasks[0].updatedAt],
  ['campo desconhecido', 'data.json', (d) => (d.tasks[0].extra = 1)],
  ['data inválida', 'data.json', (d) => (d.tasks[0].createdAt = '22/12/2026')],
  ['prazo impossível', 'data.json', (d) => (d.tasks[0].dueDate = '2027-02-30')],
  ['concluída sem data de conclusão', 'data.json', (d) => Object.assign(d.tasks[0], { status: 'done', completedAt: null })],
  ['hora impossível', 'data.json', (d) => (d.tasks[0].dueTime = '25:00')],
  ['id repetido', 'data.json', (d) => (d.tasks[1].id = d.tasks[0].id)],
  ['item de um tipo que não existe', 'data.json', (d) => (d.items[0].kind = 'nada')],
  ['campo desconhecido em um item', 'data.json', (d) => (d.items[0].extra = 1)],
  ['tema que não existe', 'data.json', (d) => (d.preferences.theme = 'roxo')],
])('recusa arquivo danificado: %s', async (_name, file, change) => {
  await fill()
  await expect(readBackup(await changed(file, change))).rejects.toThrow('danificado')
})

test('recusa arquivo cortado pela metade', async () => {
  await fill()
  const { bytes } = await createBackup()
  await expect(readBackup(bytes.slice(0, bytes.length / 2))).rejects.toThrow('não é um backup do Meu Hub')
})
