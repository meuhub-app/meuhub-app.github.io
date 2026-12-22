import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useLocation } from 'react-router'
import { backupReminder, snoozeReminder } from '../shared/backup/export.ts'

const day = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' })

/** Lembrete semanal de backup. */
export function BackupNotice() {
  const { pathname } = useLocation()
  // Confere de novo a cada troca de tela, para o app que fica aberto por dias.
  const reminder = useLiveQuery(backupReminder, [pathname])
  if (!reminder || pathname === '/backup') return null

  return (
    <div className="mb-6 rounded-lg border border-control bg-surface p-4">
      <p>
        {reminder.last
          ? `Seu último backup foi em ${day.format(new Date(reminder.last))}.`
          : 'Você ainda não fez nenhum backup neste aparelho.'}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link to="/backup" className="inline-flex min-h-11 items-center rounded-lg bg-fill px-5 font-semibold text-on-fill">
          Fazer backup
        </Link>
        <button
          type="button"
          onClick={() => snoozeReminder().catch(console.warn)}
          className="min-h-11 rounded-lg border border-control px-5 font-semibold"
        >
          Agora não
        </button>
      </div>
    </div>
  )
}
