import { LockKeyhole } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { askReset, AWAY_LIMIT, cancelReset, checkPin, hasPin, removePin, resetTime } from './pin.ts'

/** Tranca ao abrir e depois de cinco minutos fora. Trancado, nada do app fica na tela. */
export function LockGate({ children }: { children: ReactNode }) {
  const [locked, setLocked] = useState(hasPin)
  const left = useRef(0)
  useEffect(() => {
    function change() {
      if (document.visibilityState === 'hidden') left.current = Date.now()
      else if (left.current > 0 && Date.now() - left.current > AWAY_LIMIT && hasPin()) setLocked(true)
    }
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])
  return locked ? <LockScreen onOpen={() => setLocked(false)} /> : children
}

function LockScreen({ onOpen }: { onOpen: () => void }) {
  const [pin, setPin] = useState('')
  const [wrong, setWrong] = useState(false)
  const [until, setUntil] = useState(resetTime)
  const [now, setNow] = useState(Date.now)
  const wait = until === null ? 0 : Math.max(0, Math.ceil((until - now) / 1000))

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
    <main className="grid min-h-dvh place-items-center p-5">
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
    </main>
  )
}
