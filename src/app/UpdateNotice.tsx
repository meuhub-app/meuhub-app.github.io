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

  return (
    <div role="status">
      {needRefresh && (
        <div className="notice flex items-center justify-between gap-3 font-semibold">
          Há uma versão nova do app.
          <button
            type="button"
            onClick={() => updateServiceWorker()}
            className="button button-primary shrink-0"
          >
            Atualizar
          </button>
        </div>
      )}
    </div>
  )
}
