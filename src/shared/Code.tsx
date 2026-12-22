import { Check as Tick, Copy } from 'lucide-react'
import { useState } from 'react'
import { highlight } from './highlight.ts'

const colors = { comment: 'text-muted italic', text: 'text-code-text', number: 'text-code-number', keyword: 'text-code-keyword font-semibold', plain: '' }

export function Code({ code, language = '' }: { code: string; language?: string }) {
  const [copied, setCopied] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied('Copiado')
    } catch {
      setCopied('O navegador não deixou copiar')
    }
    setTimeout(() => setCopied(''), 2500)
  }

  return (
    <div className="rounded-2xl bg-page">
      <div className="flex items-center justify-between gap-2 pl-4 text-sm text-muted">
        <span>{language || 'código'}</span>
        <button type="button" onClick={copy} className="button button-quiet px-4 text-sm">
          {copied === 'Copiado' ? <Tick size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
          <span role="status">{copied || 'Copiar'}</span>
        </button>
      </div>
      {/* Com foco, dá para rolar pelo teclado. */}
      <pre tabIndex={0} aria-label="Código" className="overflow-x-auto rounded-b-2xl px-4 pb-4 font-mono text-sm leading-relaxed">
        <code>
          {highlight(code, language).map(({ type, text }, i) => (
            <span key={i} className={colors[type]}>
              {text}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
