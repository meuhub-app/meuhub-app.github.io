import { Copy, MessageCircle, Share2 } from 'lucide-react'
import { useState } from 'react'

/** Manda um texto para uma conversa. O app só prepara: quem escolhe a pessoa e envia é você. */
export function Share({ label, text }: { label: string; text: () => string }) {
  const [message, setMessage] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text())
      setMessage('Copiado. Agora é só colar na conversa.')
    } catch {
      setMessage('O navegador não deixou copiar.')
    }
  }

  return (
    <fieldset>
      <legend className="font-semibold">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(text())}`, '_blank', 'noopener')}
          className="button px-4"
        >
          <MessageCircle size={20} aria-hidden />
          WhatsApp
        </button>
        <button type="button" onClick={copy} className="button px-4">
          <Copy size={20} aria-hidden />
          Copiar para o Teams
        </button>
        {'share' in navigator && (
          // Cancelar o menu do sistema não é erro.
          <button type="button" onClick={() => navigator.share({ text: text() }).catch(() => {})} className="button px-4">
            <Share2 size={20} aria-hidden />
            Outro app
          </button>
        )}
      </div>
      <p role="status" className="text-sm text-muted not-empty:mt-2">
        {message}
      </p>
    </fieldset>
  )
}
