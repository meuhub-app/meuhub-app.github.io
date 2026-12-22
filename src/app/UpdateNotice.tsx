import { useRegisterSW } from 'virtual:pwa-register/react'

/** Aparece quando há versão nova. Só atualiza com o toque no botão. */
export function UpdateNotice() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // O app pode ficar aberto por dias: confere de novo ao voltar para ele.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration?.update().catch(() => {})
      })
    },
  })

  async function update() {
    const waiting = (await navigator.serviceWorker.getRegistration())?.waiting
    if (!waiting) return location.reload()
    // Na primeira visita, a biblioteca não recarrega a página sozinha.
    waiting.addEventListener('statechange', () => waiting.state === 'activated' && location.reload())
    updateServiceWorker()
  }

  return (
    <div role="status">
      {needRefresh && (
        <div className="notice flex items-center justify-between gap-3 font-semibold">
          Há uma versão nova do app.
          <button
            type="button"
            onClick={update}
            className="button button-primary shrink-0"
          >
            Atualizar
          </button>
        </div>
      )}
    </div>
  )
}
