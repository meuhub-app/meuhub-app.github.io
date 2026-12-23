import { Delete } from '../../shared/icons.tsx'
import { useRef, useState, type FormEvent } from 'react'
import { formatNumber } from '../../shared/money.ts'
import { Pills } from '../../shared/ui.tsx'
import { calculate } from './calculate.ts'

const science = ['sen(', 'cos(', 'tan(', '√(', 'log(', 'ln(', 'π', 'e', '^', '!', '(', ')']
const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', '0', ',', '%', '+']
const spoken: Record<string, string> = { 'sen(': 'seno', 'cos(': 'cosseno', 'tan(': 'tangente', '√(': 'raiz quadrada', 'log(': 'logaritmo', 'ln(': 'logaritmo natural', π: 'pi', '^': 'elevado a', '!': 'fatorial', '÷': 'dividir', '×': 'vezes', '-': 'menos', '+': 'mais', ',': 'vírgula', '%': 'por cento' }
const show = (value: number) => (Math.abs(value) >= 1e15 || (value !== 0 && Math.abs(value) < 1e-9) ? value.toExponential(8).replace('.', ',') : formatNumber(value, 10))

export default function CalculatorTool() {
  const input = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [angle, setAngle] = useState<'degrees' | 'radians'>('degrees')
  const [error, setError] = useState('')
  const [history, setHistory] = useState<{ text: string; value: number }[]>([])
  const options = { degrees: angle === 'degrees', last: history[0]?.value }

  // Mostra o resultado enquanto a conta é escrita. Conta pela metade não é erro.
  let preview = ''
  try {
    if (/\D/.test(text.trim())) preview = show(calculate(text, options))
  } catch {
    preview = ''
  }

  function write(next: string) {
    setText(next)
    setError('')
  }

  /** Escreve onde está o cursor. */
  function insert(sign: string) {
    const { selectionStart, selectionEnd } = input.current!
    const from = selectionStart ?? text.length
    write(text.slice(0, from) + sign + text.slice(selectionEnd ?? from))
    requestAnimationFrame(() => input.current?.setSelectionRange(from + sign.length, from + sign.length))
  }

  function erase() {
    const { selectionStart, selectionEnd } = input.current!
    const to = selectionEnd ?? text.length
    const from = selectionStart === to ? Math.max(0, to - 1) : (selectionStart ?? 0)
    write(text.slice(0, from) + text.slice(to))
    requestAnimationFrame(() => input.current?.setSelectionRange(from, from))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    try {
      const value = calculate(text, options)
      setHistory([{ text, value }, ...history].slice(0, 20))
      write(show(value).replaceAll('.', ''))
    } catch (reason) {
      setError((reason as Error).message)
    }
  }

  const key = (sign: string, look: string) => (
    <button key={sign} type="button" aria-label={spoken[sign]} onClick={() => insert(sign)} className={`min-h-13 rounded-2xl text-xl font-semibold active:scale-95 ${look}`}>
      {sign.replace('(', sign.length > 1 ? '' : '(')}
    </button>
  )

  return (
    <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
      <form onSubmit={submit} className="card grid gap-3">
        <input
          ref={input}
          aria-label="Conta"
          autoFocus
          autoComplete="off"
          // No celular, as teclas da tela bastam.
          inputMode="none"
          value={text}
          onChange={(event) => write(event.target.value)}
          className="field field-title text-right text-3xl!"
        />
        <p role="alert" className="font-semibold text-danger empty:hidden">
          {error}
        </p>
        <p className="min-h-7 text-right text-lg text-muted tabular-nums">{!error && preview && `= ${preview}`}</p>
        <div className="grid grid-cols-6 gap-1">{science.map((sign) => key(sign, 'bg-raised text-base!'))}</div>
        <div className="grid grid-cols-4 gap-1.5">
          {keys.map((sign) => key(sign, /\d|,/.test(sign) ? 'bg-page' : 'bg-coral text-on-bright'))}
          <button type="button" onClick={() => write('')} className="min-h-13 rounded-2xl bg-raised font-semibold">
            Limpar
          </button>
          <button type="button" onClick={erase} aria-label="Apagar" className="grid min-h-13 place-items-center rounded-2xl bg-raised">
            <Delete size={24} aria-hidden />
          </button>
          <button type="submit" className="button-primary col-span-2 min-h-13 rounded-2xl text-xl" aria-label="Calcular">
            =
          </button>
        </div>
        <Pills label="Ângulos" options={{ degrees: 'Graus', radians: 'Radianos' }} value={angle} onChange={setAngle} />
      </form>
      <section aria-label="Contas feitas" className="card content-start">
        <h2 className="heading">Contas feitas</h2>
        {history.length === 0 ? (
          <p className="mt-2 text-muted">Aparecem aqui até você sair desta tela. Toque em uma para usar o resultado.</p>
        ) : (
          <ul className="mt-2">
            {history.map((item, i) => (
              <li key={i}>
                <button type="button" onClick={() => insert(show(item.value).replaceAll('.', ''))} className="grid min-h-12 w-full rounded-xl py-1.5 text-right wrap-anywhere hover:bg-page">
                  <span className="text-sm text-muted">{item.text}</span>
                  <span className="text-lg font-bold tabular-nums">{show(item.value)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
