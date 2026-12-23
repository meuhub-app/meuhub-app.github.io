import { Download, ImageUp } from '../../shared/icons.tsx'
import { useEffect, useRef, useState } from 'react'
import { shrinkImage } from '../../shared/attachments.ts'
import { Field } from '../../shared/Field.tsx'
import { formatNumber } from '../../shared/money.ts'

const formats = { 'image/jpeg': 'JPG (abre em tudo)', 'image/webp': 'WebP (menor)', 'image/png': 'PNG (sem perda, maior)' }
const sizes = { 800: '800 px (mensagem)', 1280: '1280 px (trabalho)', 1920: '1920 px (tela cheia)', 100000: 'Tamanho original' }
const weight = (bytes: number) => (bytes < 1e6 ? `${Math.ceil(bytes / 1000)} KB` : `${formatNumber(bytes / 1e6, 1)} MB`)

export default function ImageTool() {
  const picker = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File>()
  const [format, setFormat] = useState('image/jpeg')
  const [size, setSize] = useState('1280')
  const [quality, setQuality] = useState(80)
  const [result, setResult] = useState<{ url: string; bytes: number }>()
  const [error, setError] = useState('')

  useEffect(() => {
    if (!file) return
    let url = ''
    let current = true
    // Espera a pessoa parar de mexer: imagem grande demora para converter.
    const timer = setTimeout(async () => {
      try {
        const blob = await shrinkImage(file, Number(size), format, quality / 100)
        if (!current) return
        url = URL.createObjectURL(blob)
        setResult({ url, bytes: blob.size })
        setError('')
      } catch {
        if (current) setError('Não deu para abrir essa imagem. Use JPG, PNG ou WebP.')
      }
    }, 250)
    return () => {
      current = false
      clearTimeout(timer)
      URL.revokeObjectURL(url)
      setResult(undefined)
    }
  }, [file, format, size, quality])

  const select = (label: string, options: Record<string, string>, value: string, onChange: (value: string) => void) => (
    <Field label={label}>
      {(id) => (
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className="field">
          {Object.entries(options).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      )}
    </Field>
  )

  return (
    <div className="card grid gap-5">
      <div>
        <button type="button" onClick={() => picker.current?.click()} className={`button ${file ? '' : 'button-primary'}`}>
          <ImageUp size={20} aria-hidden />
          {file ? 'Escolher outra' : 'Escolher imagem'}
        </button>
        <input
          ref={picker}
          type="file"
          accept="image/*"
          aria-label="Escolher imagem"
          className="hidden"
          onChange={(event) => {
            setFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        <p className="mt-2 text-muted">{file ? `${file.name}, ${weight(file.size)}` : 'A imagem não sai do seu aparelho.'}</p>
      </div>
      <p role="alert" className="font-semibold text-danger empty:hidden">
        {error}
      </p>
      {file && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {select('Lado maior', sizes, size, setSize)}
            {select('Formato', formats, format, setFormat)}
          </div>
          {format !== 'image/png' && (
            <label className="grid gap-2 font-semibold">
              <span>Qualidade: {quality}%</span>
              <input type="range" min={30} max={95} step={5} value={quality} onChange={(event) => setQuality(Number(event.target.value))} className="h-11 w-full accent-ink" />
            </label>
          )}
          {result && (
            <>
              <img src={result.url} alt="Imagem convertida" className="mx-auto max-h-96 rounded-2xl" />
              <p role="status" className="text-center font-semibold">
                {weight(result.bytes)}
                {result.bytes < file.size ? `, ${Math.round((1 - result.bytes / file.size) * 100)}% menor` : ', maior que a original: tente outro formato'}
              </p>
              <a href={result.url} download={`${file.name.replace(/\.\w+$/, '')}-menor.${format.split('/')[1].replace('jpeg', 'jpg')}`} className="button button-primary justify-self-center">
                <Download size={20} aria-hidden />
                Baixar
              </a>
            </>
          )}
        </>
      )}
    </div>
  )
}
