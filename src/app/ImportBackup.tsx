import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type ChangeEvent } from 'react'
import { downloadBackup, readAllData } from '../shared/backup/export.ts'
import {
  BackupError,
  listSnapshots,
  mergeBackup,
  readBackup,
  replaceWithBackup,
  restoreSnapshot,
  type Backup,
} from '../shared/backup/import.ts'
import { mergeData, type Conflict } from '../shared/backup/merge.ts'
import { applyAppearance } from '../shared/preference.ts'
import { useSave } from '../shared/useSave.ts'

const dateTime = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' })
const shortTime = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const heading = 'mt-10 text-[1.375rem] leading-snug font-bold'
const primary = 'mt-4 min-h-11 rounded-lg bg-fill px-5 font-semibold text-on-fill disabled:opacity-60'
const secondary = 'min-h-11 rounded-lg border border-control px-5 font-semibold disabled:opacity-60'
const SHOWN_CONFLICTS = 50

export function ImportBackup() {
  const [backup, setBackup] = useState<Backup>()
  const [invalid, setInvalid] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [save, saveError] = useSave()

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // Permite escolher o mesmo arquivo de novo.
    if (!file) return
    setBackup(undefined)
    setMessage('')
    setInvalid('')
    try {
      setBackup(await readBackup(new Uint8Array(await file.arrayBuffer())))
    } catch (reason) {
      console.warn(reason)
      setInvalid(reason instanceof BackupError ? reason.message : 'Não foi possível abrir este arquivo.')
    }
  }

  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true)
    if (await save(action())) {
      setBackup(undefined)
      setMessage(done)
    }
    setBusy(false)
  }

  async function replace({ data, preferences }: Backup) {
    const here = await readAllData()
    if (here.tasks.length + here.lists.length > 0) await downloadBackup()
    await replaceWithBackup(data)
    if (preferences.theme) applyAppearance('theme', preferences.theme)
    if (preferences.accent) applyAppearance('accent', preferences.accent)
  }

  return (
    <>
      <h2 className={heading}>Importar</h2>
      <p className="mt-2 text-muted">Escolha um backup. Você vê o que muda antes de gravar.</p>
      <label
        className={`${secondary} mt-4 inline-flex cursor-pointer items-center has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent`}
      >
        Escolher arquivo
        <input type="file" accept=".zip,application/zip" onChange={choose} className="sr-only" />
      </label>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {invalid || saveError}
      </p>
      <p role="status" className="not-empty:mt-4">
        {message}
      </p>
      {backup && (
        <Preview
          backup={backup}
          busy={busy}
          onMerge={() => run(() => mergeBackup(backup.data), 'Backup mesclado com o que estava aqui.')}
          onReplace={() => run(() => replace(backup), 'Pronto: agora este aparelho está igual ao backup.')}
          onCancel={() => setBackup(undefined)}
        />
      )}
      <Snapshots
        busy={busy}
        onRestore={(id) => run(() => restoreSnapshot(id), 'Pronto. O que estava aqui antes também ficou guardado.')}
      />
    </>
  )
}

interface PreviewProps {
  backup: Backup
  busy: boolean
  onMerge: () => void
  onReplace: () => void
  onCancel: () => void
}

function Preview({ backup, busy, onMerge, onReplace, onCancel }: PreviewProps) {
  const here = useLiveQuery(readAllData)
  if (!here) return null
  const { added, addedToTrash, addedLists, conflicts } = mergeData(here, backup.data)
  const changed = conflicts.filter(({ winner }) => winner === 'backup').length

  return (
    <section aria-label="O que vai mudar" className="mt-6 rounded-lg border border-control bg-surface p-4">
      <p className="font-semibold">Backup de {dateTime.format(new Date(backup.exportedAt))}</p>
      <p className="mt-1">
        No backup: {count(backup.data)}. Aqui: {count(here)}.
      </p>

      <h3 className="mt-6 text-lg font-semibold">Mesclar</h3>
      <p className="mt-1 text-muted">Junta os dois. O que só existe aqui fica.</p>
      <ul className="mt-2 list-disc pl-5">
        {added > 0 && <li>{plural(added, 'tarefa nova entra', 'tarefas novas entram')}</li>}
        {addedToTrash > 0 && <li>{plural(addedToTrash, 'tarefa entra', 'tarefas entram')} na lixeira</li>}
        {addedLists > 0 && <li>{plural(addedLists, 'lista nova entra', 'listas novas entram')}</li>}
        {changed > 0 && <li>{plural(changed, 'item daqui muda', 'itens daqui mudam')} para a versão do backup</li>}
        {added + addedToTrash + addedLists + changed === 0 && <li>Nada daqui muda</li>}
      </ul>
      {conflicts.length > 0 && <Conflicts conflicts={conflicts} />}
      <button type="button" disabled={busy} onClick={onMerge} className={primary}>
        Mesclar
      </button>

      <h3 className="mt-8 text-lg font-semibold">Substituir tudo</h3>
      <p className="mt-1 text-muted">
        Tira o que está aqui e deixa só o que está no backup, com o tema e a cor dele. Antes, o app baixa um backup do que
        está aqui.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={onReplace}
          className="min-h-11 rounded-lg border border-danger px-5 font-semibold text-danger disabled:opacity-60"
        >
          Substituir tudo
        </button>
        <button type="button" disabled={busy} onClick={onCancel} className={secondary}>
          Cancelar
        </button>
      </div>
    </section>
  )
}

function Conflicts({ conflicts }: { conflicts: Conflict[] }) {
  return (
    <>
      <p className="mt-4">
        {plural(conflicts.length, 'item está diferente', 'itens estão diferentes')} aqui e no backup. Fica a mudança mais
        recente:
      </p>
      <ul className="mt-2 border-t border-line">
        {conflicts.slice(0, SHOWN_CONFLICTS).map(({ id, here, backup, winner }) => (
          <li key={id} className="grid gap-1 border-b border-line py-2 wrap-anywhere">
            <ConflictSide label="Aqui" version={here} wins={winner === 'here'} />
            <ConflictSide label="No backup" version={backup} wins={winner === 'backup'} />
            <Differences here={here} backup={backup} />
          </li>
        ))}
      </ul>
      {conflicts.length > SHOWN_CONFLICTS && <p className="mt-2">E mais {conflicts.length - SHOWN_CONFLICTS}.</p>}
    </>
  )
}

function ConflictSide({ label, version, wins }: { label: string; version: Conflict['here']; wins: boolean }) {
  const { task, list, when } = version
  const item = task ?? list
  const name = task?.title ?? list?.name
  const state = !item
    ? 'apagada de vez'
    : item.deletedAt
      ? 'na lixeira'
      : list
        ? 'lista'
        : task?.status === 'done'
          ? 'concluída'
          : 'a fazer'
  return (
    <p className={wins ? 'font-semibold' : 'text-muted'}>
      {label}: {name && `“${name}”, `}
      {state}, {shortTime.format(new Date(when))}
      {wins && ' (fica esta)'}
    </p>
  )
}

const fieldNames = {
  title: 'título',
  description: 'descrição',
  dueDate: 'prazo',
  dueTime: 'hora',
  priority: 'prioridade',
  tags: 'etiquetas',
  listId: 'lista',
  subtasks: 'subtarefas',
  repeat: 'repetição',
  priorityDay: 'prioridade do dia',
}
const andList = new Intl.ListFormat('pt-BR')

/** Duas versões podem ter o mesmo título: diz em que campos elas diferem. */
function Differences({ here, backup }: { here: Conflict['here']; backup: Conflict['here'] }) {
  const [a, b] = [here.task, backup.task]
  if (!a || !b) return null
  const names = Object.entries(fieldNames).filter(
    ([key]) => JSON.stringify(a[key as keyof typeof a]) !== JSON.stringify(b[key as keyof typeof b]),
  )
  if (names.length === 0) return null
  return <p className="text-sm text-muted">Diferença: {andList.format(names.map(([, name]) => name))}</p>
}

const reasons = {
  migration: 'antes de atualizar o app',
  import: 'antes de importar um backup',
  restore: 'antes de voltar atrás',
}

function Snapshots({ busy, onRestore }: { busy: boolean; onRestore: (id: number) => void }) {
  const snapshots = useLiveQuery(listSnapshots)
  if (!snapshots?.length) return null
  return (
    <>
      <h2 className={heading}>Voltar atrás</h2>
      <p className="mt-2 text-muted">
        O app guarda até 3 cópias internas antes de mudanças grandes. Elas ficam só neste aparelho e não substituem o backup.
      </p>
      <ul className="mt-4 border-t border-line">
        {snapshots.map(({ id, createdAt, reason, data }) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3">
            <div>
              <p>
                {dateTime.format(new Date(createdAt))}, {reasons[reason]}
              </p>
              <p className="text-sm text-muted">{count(data)}</p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => onRestore(id)}
              aria-label={`Voltar para esta cópia, de ${dateTime.format(new Date(createdAt))}, ${reasons[reason]}`}
              className={secondary}
            >
              Voltar para esta
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

function count({ tasks, lists = [] }: { tasks: { deletedAt: string | null }[]; lists?: { deletedAt: string | null }[] }) {
  const trashed = tasks.filter((task) => task.deletedAt).length
  const parts = [plural(tasks.length - trashed, 'tarefa', 'tarefas')]
  const active = lists.filter((list) => !list.deletedAt).length
  if (active) parts.push(plural(active, 'lista', 'listas'))
  if (trashed) parts.push(`${trashed} na lixeira`)
  return andList.format(parts)
}

function plural(amount: number, one: string, many: string) {
  return `${amount.toLocaleString('pt-BR')} ${amount === 1 ? one : many}`
}
