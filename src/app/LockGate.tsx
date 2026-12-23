import { LockKeyhole } from '../shared/icons.tsx'
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { askReset, AWAY_LIMIT, cancelReset, checkPin, hasPin, removePin, resetTime } from './pin.ts'

/** Tranca ao abrir e depois de cinco minutos fora. O app só fica escondido, para não perder o que estava sendo digitado. */
export function LockGate({ children }: { children: ReactNode }) {
  const [locked, setLocked] = useState(hasPin)
  // Trancado desde a abertura: nem monta o app.
  const [started, setStarted] = useState(!locked)
  const left = useRef(0)
  useEffect(() => {
    function change() {
      if (document.visibilityState === 'hidden') left.current = Date.now()
      else if (left.current > 0 && Date.now() - left.current > AWAY_LIMIT && hasPin()) setLocked(true)
    }
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])
  return (
    <>
      {started && <div className={locked ? 'hidden' : 'contents'}>{children}</div>}
      {locked && (
        <LockScreen
          onOpen={() => {
            setStarted(true)
            setLocked(false)
          }}
        />
      )}
    </>
  )
}

function LockScreen({ onOpen }: { onOpen: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [pin, setPin] = useState('')
  const [wrong, setWrong] = useState(false)
  const [until, setUntil] = useState(resetTime)
  const [now, setNow] = useState(Date.now)
  const wait = until === null ? 0 : Math.max(0, Math.ceil((until - now) / 1000))

  // Janela modal: fica por cima até de outra janela que estivesse aberta. Se o navegador forçar o fechamento, ela volta.
  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  useEffect(() => {
    if (until === null) return
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [until])

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (await checkPin(pin)) {
      cancelReset()
      return onOpen()
    }
    setWrong(true)
    setPin('')
  }

  return (
    <dialog ref={dialog} aria-label="App trancado" onCancel={(event) => event.preventDefault()} onClose={() => dialog.current?.showModal()} className="m-0 h-dvh max-h-none w-screen max-w-none place-items-center bg-page p-5 text-ink open:grid">
      <form onSubmit={submit} className="card grid w-full max-w-sm gap-4 p-6!">
        <LockKeyhole size={32} aria-hidden />
        <h1 className="title">Meu Hub</h1>
        <div className="grid gap-1.5">
          <label htmlFor="pin" className="font-semibold">
            PIN
          </label>
          <input id="pin" type="password" inputMode="numeric" autoComplete="off" autoFocus maxLength={8} value={pin} onChange={({ target }) => setPin(target.value.replace(/\D/g, ''))} aria-invalid={wrong || undefined} aria-describedby="pin-error" className="field text-2xl tracking-[0.3em]" />
          <p id="pin-error" role="alert" className="font-semibold text-danger empty:hidden">
            {wrong && 'PIN errado. Tente de novo.'}
          </p>
        </div>
        <button type="submit" disabled={pin.length < 4} className="button button-primary">
          Abrir
        </button>
        {until === null ? (
          <button
            type="button"
            onClick={() => {
              askReset()
              setNow(Date.now())
              setUntil(resetTime())
            }}
            className="button button-quiet"
          >
            Esqueci o PIN
          </button>
        ) : wait > 0 ? (
          <p role="timer" className="text-muted">
            Seus dados continuam guardados. Em {Math.floor(wait / 60)}:{String(wait % 60).padStart(2, '0')} você poderá tirar o PIN. Pode fechar o app e voltar depois.
          </p>
        ) : (
          <button
            type="button"
            onClick={() => {
              removePin()
              onOpen()
            }}
            className="button"
          >
            Tirar o PIN e abrir
          </button>
        )}
      </form>
    </dialog>
  )
}
