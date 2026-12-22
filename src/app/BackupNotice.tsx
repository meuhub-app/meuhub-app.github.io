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
    <div className="notice flex flex-wrap items-center justify-between gap-3">
      <p className="font-semibold">
        {reminder.last
          ? `Seu último backup foi em ${day.format(new Date(reminder.last))}.`
          : 'Você ainda não fez nenhum backup neste aparelho.'}
      </p>
      <div className="flex flex-wrap gap-2">
        <Link to="/backup" className="button button-primary">
          Fazer backup
        </Link>
        <button
          type="button"
          onClick={() => snoozeReminder().catch(console.warn)}
          className="button"
        >
          Agora não
        </button>
      </div>
    </div>
  )
}
