import { strToU8, zipSync, type Zippable } from 'fflate'
import { db, type Item } from '../db/db.ts'
import { sha256 } from '../ids.ts'
import { readStored } from '../preference.ts'

const DAY = 24 * 60 * 60 * 1000

export type BackupData = Awaited<ReturnType<typeof readAllData>>

/** Tudo o que um backup guarda do banco. Tabela nova com dados do usuário entra aqui. */
export function readAllData() {
  return db.transaction('r', db.tasks, db.lists, db.items, db.tombstones, async () => ({
    tasks: await db.tasks.toArray(),
    lists: await db.lists.toArray(),
    items: await db.items.toArray(),
    tombstones: await db.tombstones.toArray(),
  }))
}

export async function createBackup() {
  const now = new Date()
  const data = await readAllData()
  const preferences = { theme: readStored('theme'), accent: readStored('accent') }
  const content = strToU8(JSON.stringify({ ...data, preferences }))
  const manifest = {
    app: 'meu-hub',
    schemaVersion: db.verno,
    exportedAt: now.toISOString(),
    counts: {
      tasks: data.tasks.length,
      lists: data.lists.length,
      items: data.items.length,
      tombstones: data.tombstones.length,
    },
    sha256: await sha256(content),
  }
  const files: Zippable = { 'manifest.json': strToU8(JSON.stringify(manifest, null, 2)), 'data.json': content }
  // Fotos e áudios já são comprimidos: tentar de novo só gastaria tempo.
  for (const { id, bytes } of await attachments(data.items)) files[`files/${id}`] = [bytes, { level: 0 }]
  const bytes = zipSync(files)
  // O formato sueco é AAAA-MM-DD HH:MM, no horário local.
  const [day, time] = now.toLocaleString('sv-SE').split(' ')
  return { name: `meu-hub-${day}-${time.slice(0, 5).replace(':', 'h')}.zip`, bytes }
}

/** O conteúdo dos anexos que estes itens usam. */
async function attachments(items: Item[]) {
  const found = await db.files.bulkGet(items.filter(({ kind }) => kind === 'file').map(({ id }) => id))
  return found.filter((file) => file !== undefined)
}

/** Gera o arquivo e entrega ao navegador, que não confirma se ele foi mesmo salvo. */
export async function downloadBackup() {
  const { name, bytes } = await createBackup()
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  await markBackupDone()
  return name
}

/** Manda o arquivo para outro app (Drive, e-mail...). Só existe onde o navegador aceita compartilhar ZIP. */
export function canShareBackup() {
  return navigator.canShare?.({ files: [new File([''], 'backup.zip', { type: 'application/zip' })] }) ?? false
}
export async function shareBackup() {
  const { name, bytes } = await createBackup()
  await navigator.share({ files: [new File([bytes], name, { type: 'application/zip' })] })
  await markBackupDone()
  return name
}

export async function markBackupDone() {
  await db.device.put({ key: 'lastBackupAt', value: new Date().toISOString() })
}

export async function lastBackupAt() {
  return (await db.device.get('lastBackupAt'))?.value ?? null
}

/** Semanal até a sincronização existir (Fase 6). Devolve nulo quando não é hora. */
export async function backupReminder() {
  const now = Date.now()
  const snoozedUntil = await db.device.get('backupSnoozedUntil')
  if (snoozedUntil && Date.parse(snoozedUntil.value) > now) return null
  const last = await lastBackupAt()
  const oldest = await Promise.all([db.tasks, db.items].map((table) => (table as typeof db.tasks).orderBy('createdAt').first()))
  const since = last ?? oldest.flatMap((item) => item?.createdAt ?? []).toSorted()[0]
  return since && now - Date.parse(since) >= 7 * DAY ? { last } : null
}

export async function snoozeReminder() {
  await db.device.put({ key: 'backupSnoozedUntil', value: new Date(Date.now() + DAY).toISOString() })
}
