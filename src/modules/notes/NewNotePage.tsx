import { useEffect, useRef } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { useSave } from '../../shared/useSave.ts'
import { createNote, openDiary } from './notes.ts'
import { templates, type TemplateId } from './templates.ts'

/** Cria a nota e já abre. O endereço diz o quê: `modelo`, `pasta` ou `dia` (diário). */
export function Component() {
  const [params] = useSearchParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const started = useRef(false)
  const [save, error] = useSave()

  useEffect(() => {
    if (started.current) return
    started.current = true
    const day = params.get('dia')
    const template = params.get('modelo') ?? ''
    const create = async () =>
      day && /^\d{4}-\d\d-\d\d$/.test(day)
        ? openDiary(day)
        : (await createNote({ ...state?.initial, folder: params.get('pasta'), template: Object.hasOwn(templates, template) ? (template as TemplateId) : undefined })).id
    save(create().then((id) => navigate(`/notas/${id}`, { replace: true, state: { writing: true } })))
  }, [params, state, navigate, save])

  return (
    <p role="alert" className="screen pt-10 font-semibold text-danger">
      {error}
    </p>
  )
}
