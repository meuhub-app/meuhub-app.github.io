import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { downloadBackup, lastBackupAt } from '../shared/backup/export.ts'
import { ImportBackup } from './ImportBackup.tsx'

const dateTime = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' })

export function Component() {
  const last = useLiveQuery(lastBackupAt)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function exportBackup() {
    setMessage('')
    setError('')
    try {
      const name = await downloadBackup()
      setMessage(`Arquivo criado: ${name}. Confira se ele está nos seus downloads e guarde uma cópia fora deste aparelho.`)
    } catch (reason) {
      console.error(reason)
      setError('O backup não foi criado. Tente de novo; se continuar, feche e abra o app.')
    }
  }

  return (
    <>
      <h1 className="text-[1.75rem] leading-tight font-bold">Backup</h1>
      <p className="mt-1 text-muted">
        Seus dados ficam só neste aparelho: celular e PC têm dados separados. Para levar de um para o outro, exporte em um e
        mescle no outro.
      </p>

      <h2 className="mt-8 text-[1.375rem] leading-snug font-bold">Exportar</h2>
      <p className="mt-2">
        {last === undefined ? ' ' : last ? `Último backup: ${dateTime.format(new Date(last))}.` : 'Nenhum backup feito neste aparelho.'}
      </p>
      <p className="mt-2 text-muted">O arquivo leva tudo, inclusive a lixeira. Ele não tem senha: quem abrir consegue ler.</p>
      <button
        type="button"
        onClick={exportBackup}
        className="mt-4 min-h-11 rounded-lg bg-fill px-5 font-semibold text-on-fill"
      >
        Exportar backup
      </button>
      <p role="status" className="wrap-anywhere not-empty:mt-4">
        {message}
      </p>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>

      <ImportBackup />
    </>
  )
}
