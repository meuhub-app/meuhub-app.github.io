import { useEffect, useState } from 'react'
import { db } from './db/db.ts'
import { createItem } from './db/items.ts'

const MAX_SIDE = 1600

/** Guarda o conteúdo e o registro. Se parar no meio, sobra só um conteúdo sem dono, que a limpeza da lixeira remove. */
export async function attach(parentId: string, blob: Blob, name: string) {
  const id = crypto.randomUUID()
  await db.files.put({ id, bytes: new Uint8Array(await blob.arrayBuffer()) })
  await createItem('file', { name, type: blob.type, size: blob.size }, { id, parentId })
}

/** Foto de celular tem vários MB: diminui para caber no aparelho e no backup. */
export async function shrinkImage(file: Blob, maxSide = MAX_SIDE, type = 'image/webp', quality = 0.82) {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return canvasBlob(canvas, type, quality)
}

export function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Imagem não gerada'))), type, quality)
  })
}

/** Endereço temporário do conteúdo. Vazio enquanto carrega; nulo se o conteúdo não está no aparelho. */
export function useFileUrl(id: string, type: string) {
  const [url, setUrl] = useState<string | null>('')
  useEffect(() => {
    let made = ''
    let active = true
    db.files.get(id).then(
      (file) => {
        if (!active) return
        if (file) made = URL.createObjectURL(new Blob([file.bytes], { type }))
        setUrl(made || null)
      },
      () => active && setUrl(null),
    )
    return () => {
      active = false
      URL.revokeObjectURL(made)
    }
  }, [id, type])
  return url
}
