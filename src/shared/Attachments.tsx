import { Camera, Download, Mic, Pencil, Square, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { attach, shrinkImage, useFileUrl } from './attachments.ts'
import { useItems, type Item } from './db/items.ts'
import { Drawing } from './Drawing.tsx'
import { Section, IconButton } from './ui.tsx'
import { useSave } from './useSave.ts'
import { useUndo } from './useUndo.tsx'

const MAX_MINUTES = 30

/** Fotos, desenhos e áudios de um item. Ficam no aparelho e entram no backup. */
export function Attachments({ parentId, onTrash }: { parentId: string; onTrash: (id: string) => void }) {
  const files = useItems('file', parentId) ?? []
  const picker = useRef<HTMLInputElement>(null)
  const [drawing, setDrawing] = useState(false)
  const [problem, setProblem] = useState('')
  const [save, error] = useSave()

  async function addPhotos(list: File[]) {
    setProblem('')
    for (const file of list) {
      const small = await shrinkImage(file).catch(() => null)
      if (small) await save(attach(parentId, small, file.name.replace(/\.\w+$/, '') || 'Foto'))
      else setProblem(`Não deu para abrir “${file.name}”. Use uma imagem JPG, PNG ou WebP.`)
    }
  }

  return (
    <Section title="Anexos">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => picker.current?.click()} className="button px-4">
          <Camera size={20} aria-hidden />
          Foto
        </button>
        <input
          ref={picker}
          type="file"
          accept="image/*"
          multiple
          aria-label="Escolher fotos"
          className="hidden"
          onChange={(event) => {
            addPhotos([...(event.target.files ?? [])])
            event.target.value = ''
          }}
        />
        <button type="button" onClick={() => setDrawing(true)} className="button px-4">
          <Pencil size={20} aria-hidden />
          Desenho
        </button>
        <Recorder onProblem={setProblem} onDone={(blob, name) => save(attach(parentId, blob, name))} />
      </div>
      <p role="alert" className="font-semibold text-danger not-empty:mt-3">
        {problem || error}
      </p>
      {files.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3">
          {files.map((file) => (
            <Attachment key={file.id} file={file} onTrash={() => onTrash(file.id)} />
          ))}
        </ul>
      )}
      {drawing && (
        <Drawing
          onClose={() => setDrawing(false)}
          onDone={async (blob) => {
            if (await save(attach(parentId, blob, 'Desenho'))) setDrawing(false)
          }}
        />
      )}
    </Section>
  )
}

function Attachment({ file, onTrash }: { file: Item<'file'>; onTrash: () => void }) {
  const url = useFileUrl(file.id, file.type)
  const [big, setBig] = useState(false)
  const audio = file.type.startsWith('audio/')
  const extension = file.type.split(/[/;]/)[1] ?? 'bin'
  return (
    <li className={`card grid content-between gap-2 p-3 ${big || audio ? 'col-span-2' : ''}`}>
      {url === null ? (
        <p className="p-2 text-muted">O conteúdo não está neste aparelho.</p>
      ) : audio ? (
        url && <audio controls src={url} aria-label={file.name} className="w-full" />
      ) : (
        <button type="button" onClick={() => setBig(!big)} aria-label={`${big ? 'Diminuir' : 'Aumentar'}: ${file.name}`} className="overflow-hidden rounded-2xl bg-white">
          {url && <img src={url} alt={file.name} className={big ? 'w-full' : 'h-40 w-full object-cover'} />}
        </button>
      )}
      <div className="flex items-center gap-1">
        <span className="min-w-0 flex-1 truncate pl-1 text-sm text-muted">{file.name}</span>
        {url && (
          <a href={url} download={`${file.name}.${extension}`} aria-label={`Baixar: ${file.name}`} className="grid size-11 place-items-center rounded-full text-muted hover:bg-raised">
            <Download size={20} aria-hidden />
          </a>
        )}
        <IconButton label={`Excluir: ${file.name}`} icon={Trash2} onClick={onTrash} />
      </div>
    </li>
  )
}

function Recorder({ onDone, onProblem }: { onDone: (blob: Blob, name: string) => void; onProblem: (text: string) => void }) {
  const recorder = useRef<MediaRecorder>(null)
  const [since, setSince] = useState<number>()
  const [now, setNow] = useState(0)

  useEffect(() => {
    if (!since) return
    const timer = setInterval(() => {
      setNow(Date.now())
      if (Date.now() - since > MAX_MINUTES * 60_000) recorder.current?.stop()
    }, 500)
    return () => clearInterval(timer)
  }, [since])

  // Saiu da tela gravando: para e guarda o que já foi gravado.
  useEffect(() => () => {
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }, [])

  async function start() {
    onProblem('')
    try {
      // O navegador só pede a permissão agora, quando a pessoa quis gravar.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const pieces: Blob[] = []
      const next = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 })
      next.ondataavailable = ({ data }) => pieces.push(data)
      next.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        setSince(undefined)
        onDone(new Blob(pieces, { type: next.mimeType }), `Áudio de ${new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`)
      }
      next.start()
      recorder.current = next
      setNow(Date.now())
      setSince(Date.now())
    } catch {
      onProblem('Não deu para usar o microfone. Veja se ele está ligado e se o navegador tem permissão.')
    }
  }

  if (since === undefined) {
    return (
      <button type="button" onClick={start} className="button px-4">
        <Mic size={20} aria-hidden />
        Áudio
      </button>
    )
  }
  const seconds = Math.max(0, Math.floor((now - since) / 1000))
  return (
    <button type="button" onClick={() => recorder.current?.stop()} className="button bg-fill px-4 text-on-bright">
      <Square size={18} fill="currentColor" aria-hidden />
      Parar e salvar
      <span className="tabular-nums">
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
      </span>
    </button>
  )
}

/** Os anexos dentro de uma janela, com o "Desfazer" dentro dela também: o que está atrás da janela não pode ser tocado. */
export function DialogAttachments({ parentId }: { parentId: string }) {
  const [save, error] = useSave()
  const { undoBar, trash } = useUndo(save)
  return (
    <>
      <Attachments parentId={parentId} onTrash={(id) => trash(id, 'Anexo na lixeira')} />
      <p role="alert" className="font-semibold text-danger not-empty:mt-3">
        {error}
      </p>
      {undoBar}
    </>
  )
}
