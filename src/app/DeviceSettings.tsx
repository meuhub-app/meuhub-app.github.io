import { useEffect, useState } from 'react'
import { useInstallPrompt } from './installPrompt.ts'

const button = 'mt-3 min-h-11 rounded-lg border border-control px-5 font-semibold'
const heading = 'mt-10 text-[1.375rem] leading-snug font-bold'

export function InstallSettings() {
  const install = useInstallPrompt()
  const [offline, setOffline] = useState(false)
  const installed = matchMedia('(display-mode: standalone)').matches
  // O iPad se apresenta como Mac, mas tem tela de toque.
  const iphone = /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

  useEffect(() => {
    navigator.serviceWorker?.ready.then(() => setOffline(true))
  }, [])

  return (
    <section>
      <h2 className={heading}>Aplicativo</h2>
      <p className="mt-2">
        {offline ? 'Pronto para abrir sem internet.' : 'Ainda não está pronto para abrir sem internet.'}
      </p>
      {installed ? (
        <p className="mt-2">Instalado neste aparelho.</p>
      ) : install ? (
        <button type="button" onClick={() => install.prompt()} className={button}>
          Instalar neste aparelho
        </button>
      ) : iphone ? (
        <p className="mt-2">
          Para instalar, abra este site no Safari, toque em Compartilhar e em Adicionar à Tela de Início. Depois, use só o
          app instalado: ele guarda os dados separado do Safari.
        </p>
      ) : (
        <p className="mt-2">Para instalar, abra o menu do navegador e procure por Instalar ou Adicionar à tela inicial.</p>
      )}
    </section>
  )
}

export function StorageSettings() {
  const [storage, setStorage] = useState<Awaited<ReturnType<typeof readStorage>>>()
  const [denied, setDenied] = useState(false)

  useEffect(() => {
    readStorage().then(setStorage, console.warn)
  }, [])

  async function askProtection() {
    setDenied(!(await navigator.storage.persist()))
    setStorage(await readStorage())
  }

  return (
    <section>
      <h2 className={heading}>Armazenamento</h2>
      {storage ? (
        <>
          {storage.usage !== undefined && <p className="mt-2">Espaço usado: {formatSize(storage.usage)}</p>}
          <p className="mt-2">
            {storage.persisted
              ? 'Dados protegidos: o navegador não apaga nada sozinho.'
              : 'Dados sem proteção: se faltar espaço no aparelho, o navegador pode apagar tudo. Instalar o app costuma liberar a proteção.'}
          </p>
          {!storage.persisted && (
            <button type="button" onClick={askProtection} className={button}>
              Pedir proteção
            </button>
          )}
          <p role="status" className="not-empty:mt-3">
            {denied && 'O navegador não liberou agora. Use o app por alguns dias ou instale, e tente de novo.'}
          </p>
        </>
      ) : (
        <p className="mt-2 text-muted">Este navegador não informa o espaço usado.</p>
      )}
    </section>
  )
}

async function readStorage() {
  if (!navigator.storage) return
  const [{ usage }, persisted] = await Promise.all([navigator.storage.estimate(), navigator.storage.persisted()])
  return { usage, persisted }
}

function formatSize(bytes: number) {
  const megabytes = bytes / 1_000_000
  if (megabytes < 0.1) return 'menos de 0,1 MB'
  return `${megabytes.toLocaleString('pt-BR', { maximumFractionDigits: megabytes < 10 ? 1 : 0 })} MB`
}
