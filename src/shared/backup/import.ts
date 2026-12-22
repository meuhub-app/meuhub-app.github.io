import { strFromU8, unzipSync } from 'fflate'
import { z } from 'zod'
import { db, type Snapshot } from '../db/db.ts'
import { appearance } from '../preference.ts'
import { readAllData, sha256, type BackupData } from './export.ts'
import { mergeData } from './merge.ts'

const MAX_SIZE = 200_000_000
const KEPT_SNAPSHOTS = 3

const moment = z.iso.datetime({ precision: 3 })
const dataSchema = z.strictObject({
  tasks: z.array(
    z.strictObject({
      id: z.uuid(),
      createdAt: moment,
      updatedAt: moment,
      deletedAt: moment.nullable(),
      deletedWith: z.uuid().nullable(),
      tags: z.array(z.string()),
      favorite: z.boolean(),
      title: z.string().regex(/\S/),
      status: z.enum(['todo', 'done']),
      completedAt: moment.nullable(),
    }),
  ),
  tombstones: z.array(z.strictObject({ id: z.uuid(), deletedAt: moment })),
})
const fileSchema = dataSchema.extend({
  preferences: z.strictObject({
    theme: z.enum(appearance.theme).nullable(),
    accent: z.enum(appearance.accent).nullable(),
  }),
})
const manifestSchema = z.object({
  app: z.literal('meu-hub'),
  schemaVersion: z.int().positive(),
  exportedAt: moment,
  counts: z.object({ tasks: z.int(), tombstones: z.int() }),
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
    const { preferences, ...data } = fileSchema.parse(migrate(JSON.parse(strFromU8(files['data.json'])), manifest.schemaVersion))
    const ids = [...data.tasks, ...data.tombstones].map(({ id }) => id)
    if (new Set(ids).size !== ids.length) throw new Error('id repetido')
    if (data.tasks.length !== manifest.counts.tasks || data.tombstones.length !== manifest.counts.tombstones) {
      throw new Error('contagem diferente do manifesto')
    }
    return { exportedAt: manifest.exportedAt, data, preferences }
  } catch (cause) {
    throw damaged(cause)
  }
}

function open(bytes: Uint8Array) {
  try {
    const files = unzipSync(bytes, {
      filter: ({ name, originalSize }) => {
        if (originalSize > MAX_SIZE) throw new Error('arquivo grande demais')
        return name === 'manifest.json' || name === 'data.json'
      },
    })
    return { files, manifest: manifestSchema.parse(JSON.parse(strFromU8(files['manifest.json']))) }
  } catch (cause) {
    throw new BackupError('Este arquivo não é um backup do Meu Hub, ou está incompleto.', { cause })
  }
}

/** Leva dados de uma versão antiga do banco para o formato atual. */
function migrate(data: Record<string, unknown>, schemaVersion: number) {
  return schemaVersion < 2 ? { ...data, tombstones: [] } : data
}

export function mergeBackup(data: BackupData) {
  return changeEverything('import', async (here) => {
    // Refaz a conta com o banco travado: algo pode ter mudado desde a prévia.
    const { tasks, tombstones } = mergeData(here, data)
    await db.tasks.bulkDelete(tombstones.map(({ id }) => id))
    await db.tombstones.bulkDelete(tasks.map(({ id }) => id))
    await write({ tasks, tombstones })
  })
}

export function replaceWithBackup(data: BackupData) {
  return changeEverything('import', () => replaceAll(data))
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
  return db.transaction('rw', db.tasks, db.tombstones, db.snapshots, async () => {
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
  await db.tasks.clear()
  await db.tombstones.clear()
  await write(data)
}

async function write({ tasks, tombstones }: BackupData) {
  await db.tasks.bulkPut(tasks)
  await db.tombstones.bulkPut(tombstones)
}

export function listSnapshots() {
  return db.snapshots.orderBy('id').reverse().toArray()
}
