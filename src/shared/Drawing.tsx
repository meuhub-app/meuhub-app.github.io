import { Eraser, Undo2 } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { canvasBlob } from './attachments.ts'

const inks = { Preto: '#1a1d2e', Azul: '#2453d0', Vermelho: '#d8382a', Verde: '#0b8a5f', Amarelo: '#ffb52e' }
const sizes = { Fino: 4, Médio: 10, Grosso: 24 }
const WIDTH = 1200
const HEIGHT = 1200

interface Stroke {
  color: string
  size: number
  points: [number, number][]
}

/** Folha branca para desenhar com o dedo, a caneta ou o mouse. */
export function Drawing({ onDone, onClose }: { onDone: (blob: Blob) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const current = useRef<Stroke>(null)
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [color, setColor] = useState(inks.Preto)
  const [size, setSize] = useState(sizes.Médio)
  const [discard, setDiscard] = useState(false)

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  useEffect(() => {
    const context = canvas.current!.getContext('2d')!
    context.fillStyle = '#fff'
    context.fillRect(0, 0, WIDTH, HEIGHT)
    strokes.forEach((stroke) => paint(context, stroke, 0))
  }, [strokes])

  function point(event: PointerEvent): [number, number] {
    const box = canvas.current!.getBoundingClientRect()
    return [((event.clientX - box.left) / box.width) * WIDTH, ((event.clientY - box.top) / box.height) * HEIGHT]
  }

  function down(event: PointerEvent) {
    if (event.button !== 0 || current.current) return
    canvas.current!.setPointerCapture(event.pointerId)
    current.current = { color, size: color === '#fff' ? size * 3 : size, points: [point(event)] }
    paint(canvas.current!.getContext('2d')!, current.current, 0)
    setDiscard(false)
  }

  function move(event: PointerEvent) {
    const stroke = current.current
    if (!stroke) return
    stroke.points.push(point(event))
    paint(canvas.current!.getContext('2d')!, stroke, stroke.points.length - 2)
  }

  function up() {
    if (!current.current) return
    setStrokes([...strokes, current.current])
    current.current = null
  }

  function close() {
    // Desenho descartado não volta: pede confirmação.
    if (strokes.length === 0 || discard) onClose()
    else setDiscard(true)
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Desenho"
      className="dialog md:max-w-2xl"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <div className="grid gap-3 overflow-y-auto p-4">
        <canvas
          ref={canvas}
          width={WIDTH}
          height={HEIGHT}
          role="img"
          aria-label="Folha de desenho"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="mx-auto aspect-square w-full max-w-[60dvh] touch-none rounded-2xl border border-line bg-white"
        />
        <div className="flex flex-wrap items-center gap-1">
          {Object.entries(inks).map(([name, value]) => (
            <button key={name} type="button" aria-label={name} aria-pressed={color === value} onClick={() => setColor(value)} className="grid size-11 place-items-center rounded-full aria-pressed:bg-raised">
              <span className={`rounded-full border border-line ${color === value ? 'size-8' : 'size-6'}`} style={{ background: value }} />
            </button>
          ))}
          <button type="button" aria-pressed={color === '#fff'} onClick={() => setColor('#fff')} className="toggle px-3 font-semibold">
            <Eraser size={18} aria-hidden className="mr-1.5 inline" />
            Borracha
          </button>
          {Object.entries(sizes).map(([name, value]) => (
            <button key={name} type="button" aria-pressed={size === value} onClick={() => setSize(value)} className="toggle px-3 font-semibold">
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-2 border-t border-line p-3.5">
        <button type="button" onClick={close} className={`button ${discard ? 'button-danger' : 'button-quiet'}`}>
          {discard ? 'Descartar o desenho' : 'Cancelar'}
        </button>
        <span className="flex gap-2">
          <button type="button" disabled={strokes.length === 0} onClick={() => setStrokes(strokes.slice(0, -1))} aria-label="Desfazer o último traço" className="button px-4">
            <Undo2 size={20} aria-hidden />
          </button>
          <button type="button" disabled={strokes.length === 0} onClick={async () => onDone(await canvasBlob(canvas.current!, 'image/png'))} className="button button-primary">
            Salvar
          </button>
        </span>
      </div>
    </dialog>
  )
}

/** Desenha o traço a partir de um ponto: assim, cada movimento pinta só o pedaço novo. */
function paint(context: CanvasRenderingContext2D, { color, size, points }: Stroke, from: number) {
  context.strokeStyle = color
  context.lineWidth = size
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.beginPath()
  context.moveTo(...points[from])
  for (const [x, y] of points.slice(from)) context.lineTo(x, y)
  context.stroke()
}
