import { useState, type FormEvent } from 'react'
import { useStoredList } from '../shared/preference.ts'
import { isPin, PIN, removePin, savePin } from './pin.ts'

export function PinSettings() {
  const active = useStoredList(PIN).length > 0
  const [pin, setPin] = useState('')
  const [again, setAgain] = useState('')
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!isPin(pin)) return setMessage('Use de 4 a 8 números.')
    if (pin !== again) return setMessage('Os dois PINs estão diferentes.')
    await savePin(pin)
    setPin('')
    setAgain('')
    setMessage('PIN ligado. Ele será pedido na próxima vez que você abrir o app.')
  }

  return (
    <section className="card mt-3.5">
      <h2 className="heading">Bloqueio por PIN</h2>
      <p className="mt-2 max-w-prose text-muted">
        Só esconde a tela, para quem pegar o aparelho por um momento. Ele não criptografa (embaralha) seus dados: quem entende de computador ainda consegue ler. Se esquecer, dá para tirar o PIN depois de 5 minutos, sem perder nada.
      </p>
      {active ? (
        <button
          type="button"
          onClick={() => {
            removePin()
            setMessage('PIN desligado.')
          }}
          className="button mt-4"
        >
          Desligar o PIN
        </button>
      ) : (
        <form onSubmit={submit} className="mt-4 grid max-w-sm grid-cols-2 gap-3">
          {[
            { label: 'Novo PIN', value: pin, change: setPin },
            { label: 'De novo', value: again, change: setAgain },
          ].map(({ label, value, change }) => (
            <label key={label} className="grid gap-1.5 font-semibold">
              {label}
              <input type="password" inputMode="numeric" autoComplete="off" maxLength={8} value={value} onChange={({ target }) => change(target.value.replace(/\D/g, ''))} className="field" />
            </label>
          ))}
          <button type="submit" className="button col-span-2 justify-self-start">
            Ligar o PIN
          </button>
        </form>
      )}
      <p role="status" className="not-empty:mt-3">
        {message}
      </p>
    </section>
  )
}
