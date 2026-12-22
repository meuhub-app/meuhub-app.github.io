import { strToU8, zipSync } from 'fflate'
import { db } from '../db/db.ts'
import { readStored } from '../preference.ts'

const DAY = 24 * 60 * 60 * 1000

export type BackupData = Awaited<ReturnType<typeof readAllData>>

/** Tudo o que um backup guarda do banco. Tabela nova com dados do usuário entra aqui. */
export function readAllData() {
  return db.transaction('r', db.tasks, db.lists, db.tombstones, async () => ({
    tasks: await db.tasks.toArray(),
    lists: await db.lists.toArray(),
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
    counts: { tasks: data.tasks.length, lists: data.lists.length, tombstones: data.tombstones.length },
    sha256: await sha256(content),
  }
  const bytes = zipSync({
    'manifest.json': strToU8(JSON.stringify(manifest, null, 2)),
    'data.json': content,
  })
  // O formato sueco é AAAA-MM-DD HH:MM, no horário local.
  const [day, time] = now.toLocaleString('sv-SE').split(' ')
  return { name: `meu-hub-${day}-${time.slice(0, 5).replace(':', 'h')}.zip`, bytes }
}

/** Impressão digital do conteúdo: muda se um único byte mudar. */
export async function sha256(bytes: Uint8Array<ArrayBuffer>) {
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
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
  const since = last ?? (await db.tasks.orderBy('createdAt').first())?.createdAt
  return since && now - Date.parse(since) >= 7 * DAY ? { last } : null
}

export async function snoozeReminder() {
  await db.device.put({ key: 'backupSnoozedUntil', value: new Date(Date.now() + DAY).toISOString() })
}
