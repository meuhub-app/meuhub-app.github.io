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
        <div className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-accent bg-surface p-2 pl-4">
          Há uma versão nova do app.
          <button
            type="button"
            onClick={() => updateServiceWorker()}
            className="min-h-11 shrink-0 rounded-lg bg-fill px-5 font-semibold text-on-fill"
          >
            Atualizar
          </button>
        </div>
      )}
    </div>
  )
}
