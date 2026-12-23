import { Check, Copy } from '../../shared/icons.tsx'
import { useState } from 'react'

export function CopyButton({ text, label = 'Copiar' }: { text: string; label?: string }) {
  const [message, setMessage] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Copiado')
    } catch {
      setMessage('O navegador não deixou copiar')
    }
    setTimeout(() => setMessage(''), 2500)
  }

  return (
    <button type="button" onClick={copy} disabled={!text} className="button">
      {message === 'Copiado' ? <Check size={20} aria-hidden /> : <Copy size={20} aria-hidden />}
      <span role="status">{message || label}</span>
    </button>
  )
}
