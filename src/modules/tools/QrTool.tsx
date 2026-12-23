import { Download } from '../../shared/icons.tsx'
import { useMemo, useState } from 'react'
import { Field } from '../../shared/Field.tsx'
import { qrCode } from './qr.ts'

const MARGIN = 4

export default function QrTool() {
  const [text, setText] = useState('')
  const cells = useMemo(() => (text.trim() ? qrCode(text.trim()) : undefined), [text])
  const size = cells ? cells.length + MARGIN * 2 : 0
  const path = cells?.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x + MARGIN} ${y + MARGIN}h1v1h-1z` : ''))).join('')

  function download() {
    const scale = Math.ceil(1000 / size)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size * scale
    const context = canvas.getContext('2d')!
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.scale(scale, scale)
    context.fillStyle = '#000'
    context.fill(new Path2D(path))
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = 'qr-code.png'
    link.click()
  }

  return (
    <div className="card grid gap-5">
      <Field label="Link ou texto" hint="O código é feito no aparelho e não vence.">
        {(id) => <textarea id={id} rows={2} value={text} onChange={(event) => setText(event.target.value)} className="field field-sizing-content min-h-20 resize-none py-3" />}
      </Field>
      {cells === null && (
        <p role="alert" className="font-semibold text-danger">
          O texto é grande demais para um QR code. Use um link.
        </p>
      )}
      {cells && (
        <>
          <svg role="img" aria-label="QR code do texto" viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" className="mx-auto w-full max-w-72 rounded-2xl">
            <rect width={size} height={size} fill="#fff" />
            <path d={path} fill="#000" />
          </svg>
          <button type="button" onClick={download} className="button button-primary justify-self-center">
            <Download size={20} aria-hidden />
            Baixar imagem
          </button>
        </>
      )}
    </div>
  )
}
