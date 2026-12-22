import { strFromU8, unzipSync } from 'fflate'
import { z } from 'zod'
import { db, recordTables, taskDefaults, type Snapshot, type StoredFile } from '../db/db.ts'
import { itemSchema, listSchema, moment, taskSchema, tombstoneSchema } from '../db/schemas.ts'
import { sha256 } from '../ids.ts'
import { appearance } from '../preference.ts'
import { readAllData, type BackupData } from './export.ts'
import { mergeData } from './merge.ts'

const MAX_SIZE = 200_000_000
const FILE_NAME = /^files\/([0-9a-f-]{36})$/
const KEPT_SNAPSHOTS = 3

const dataSchema = z.strictObject({
  tasks: z.array(taskSchema),
  lists: z.array(listSchema),
  items: z.array(itemSchema),
  tombstones: z.array(tombstoneSchema),
}) as unknown as z.ZodType<BackupData>
const preferencesSchema = z.strictObject({
  theme: z.enum(appearance.theme).nullable(),
  accent: z.enum(appearance.accent).nullable(),
})
const manifestSchema = z.object({
  app: z.literal('meu-hub'),
  schemaVersion: z.int().positive(),
  exportedAt: moment,
  // Listas entraram na versão 3, e os outros itens na 4.
  counts: z.object({ tasks: z.int(), lists: z.int().default(0), items: z.int().default(0), tombstones: z.int() }),
  // Os primeiros backups não tinham este campo.
  sha256: z.string().optional(),
})

export type Backup = Awaited<ReturnType<typeof readBackup>>

/** Mensagem pronta para mostrar na tela. */
export class BackupError extends Error {}

const damaged = (cause?: unknown) =>
  new BackupError('Este backup está danificado ou foi alterado. Nada foi mudado aqui.', { cause })

/** Confere o arquivo inteiro. Se algo estiver errado, explica e não devolve nada. */
export async function readBackup(bytes: Uint8Array) {
  const { files, manifest } = open(bytes)
  if (manifest.schemaVersion > db.verno) {
    throw new BackupError('Este backup foi feito em uma versão mais nova do app. Atualize o app aqui e tente de novo.')
  }
  if (!files['data.json'] || (manifest.sha256 && manifest.sha256 !== (await sha256(files['data.json'])))) throw damaged()
  try {
    const { preferences: appearance, ...content } = JSON.parse(strFromU8(files['data.json']))
    const preferences = preferencesSchema.parse(appearance)
    const data = dataSchema.parse(migrate(content, manifest.schemaVersion))
    const ids = [...data.tasks, ...data.lists, ...data.items, ...data.tombstones].map(({ id }) => id)
    if (new Set(ids).size !== ids.length) throw new Error('id repetido')
    for (const [name, count] of Object.entries(manifest.counts)) {
      if (data[name as keyof BackupData].length !== count) throw new Error('contagem diferente do manifesto')
    }
    const attachments = Object.entries(files).flatMap(([name, bytes]) => {
      const id = name.match(FILE_NAME)?.[1]
      return id ? { id, bytes: new Uint8Array(bytes) } : []
    })
    return { exportedAt: manifest.exportedAt, data, preferences, files: attachments }
  } catch (cause) {
    throw damaged(cause)
  }
}

function open(bytes: Uint8Array) {
  try {
    const files = unzipSync(bytes, {
      filter: ({ name, originalSize }) => {
        if (originalSize > MAX_SIZE) throw new Error('arquivo grande demais')
        return name === 'manifest.json' || name === 'data.json' || FILE_NAME.test(name)
      },
    })
    return { files, manifest: manifestSchema.parse(JSON.parse(strFromU8(files['manifest.json']))) }
  } catch (cause) {
    throw new BackupError('Este arquivo não é um backup do Meu Hub, ou está incompleto.', { cause })
  }
}

/** Leva dados de uma versão antiga do banco para o formato atual. */
function migrate(data: { tasks: object[] }, schemaVersion: number) {
  if (schemaVersion >= 4) return data
  // Os campos que a versão antiga já tinha valem mais que os vazios.
  const tasks = data.tasks.map((task) => ({ ...taskDefaults(), ...task }))
  return { tombstones: [], lists: [], items: [], ...data, tasks }
}

export function mergeBackup(data: BackupData, files: StoredFile[] = []) {
  return changeEverything('import', async (here) => {
    // Refaz a conta com o banco travado: algo pode ter mudado desde a prévia.
    const { tasks, lists, items, tombstones } = mergeData(here, data)
    const gone = tombstones.map(({ id }) => id)
    for (const name of recordTables) await db.table(name).bulkDelete(gone)
    await db.tombstones.bulkDelete([...tasks, ...lists, ...items].map(({ id }) => id))
    await write({ tasks, lists, items, tombstones })
    await db.files.bulkPut(files)
  })
}

export function replaceWithBackup(data: BackupData, files: StoredFile[] = []) {
  return changeEverything('import', async () => {
    await replaceAll(data)
    // Os anexos daqui ficam: a cópia interna ainda aponta para eles.
    await db.files.bulkPut(files)
  })
}

export function restoreSnapshot(id: number) {
  return changeEverything('restore', async (_here, snapshot) => {
    if (!snapshot) throw new Error('Cópia interna não encontrada')
    await replaceAll(dataSchema.parse(migrate(snapshot.data, snapshot.schemaVersion)))
  }, id)
}

/** Guarda uma cópia interna e faz a mudança, tudo ou nada: se falhar, o banco fica como estava. */
function changeEverything(
  reason: Snapshot['reason'],
  change: (here: BackupData, snapshot?: Snapshot) => Promise<void>,
  snapshotId?: number,
) {
  return db.transaction('rw', [db.tasks, db.lists, db.items, db.files, db.tombstones, db.snapshots], async () => {
    const here = await readAllData()
    // Lida antes da limpeza abaixo, que pode apagar justamente esta cópia.
    const snapshot = snapshotId === undefined ? undefined : await db.snapshots.get(snapshotId)
    await db.snapshots.add({ createdAt: new Date().toISOString(), reason, schemaVersion: db.verno, data: here })
    const old = await db.snapshots.orderBy('id').reverse().offset(KEPT_SNAPSHOTS).primaryKeys()
    await db.snapshots.bulkDelete(old)
    await change(here, snapshot)
  })
}

async function replaceAll(data: BackupData) {
  for (const name of [...recordTables, 'tombstones']) await db.table(name).clear()
  await write(data)
}

async function write({ tasks, lists, items, tombstones }: BackupData) {
  await db.tasks.bulkPut(tasks)
  await db.lists.bulkPut(lists)
  await db.items.bulkPut(items)
  await db.tombstones.bulkPut(tombstones)
}

export function listSnapshots() {
  return db.snapshots.orderBy('id').reverse().toArray()
}
