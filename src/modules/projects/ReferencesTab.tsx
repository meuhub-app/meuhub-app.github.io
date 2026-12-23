import { ExternalLink, Plus, X } from '../../shared/icons.tsx'
import { useState } from 'react'
import { DialogAttachments } from '../../shared/Attachments.tsx'
import { updateItem } from '../../shared/db/items.ts'
import { RowsEditor } from '../../shared/RowsEditor.tsx'
import { safeLink } from '../../shared/text.ts'
import { Rows, Section } from '../../shared/ui.tsx'
import { useSave } from '../../shared/useSave.ts'
import type { Project } from './projects.ts'

export function ReferencesTab({ project }: { project: Project }) {
  const [save, error] = useSave()
  const [editing, setEditing] = useState(false)
  const [copied, setCopied] = useState('')
  const { links, palette } = project
  const change = (changes: Partial<Project>) => save(updateItem<'project'>(project.id, changes))

  async function copy(color: string) {
    try {
      await navigator.clipboard.writeText(color)
      setCopied(`${color} copiada`)
    } catch {
      setCopied('O navegador não deixou copiar')
    }
  }

  return (
    <>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      <Section
        title="Links"
        action={
          <button type="button" aria-pressed={editing} onClick={() => setEditing(!editing)} className="button px-4">
            {editing ? 'Pronto' : links.length > 0 ? 'Editar' : 'Adicionar'}
          </button>
        }
      >
        {editing ? (
          <div className="card">
            <RowsEditor
              label="Links"
              noun="link"
              columns={[
                { name: 'title', label: 'Nome', required: true },
                { name: 'url', label: 'Endereço', type: 'url', required: true },
              ]}
              value={links}
              blank={{ title: '', url: '' }}
              onChange={(next) => change({ links: next })}
            />
          </div>
        ) : links.length === 0 ? (
          <p className="card text-muted">Tutoriais, jogos parecidos, documentos.</p>
        ) : (
          <Rows label="Links">
            {links.map(({ id, title, url }) => (
              <li key={id}>
                <a href={safeLink(url) ?? undefined} target="_blank" rel="noopener noreferrer" className="flex min-h-15 items-center gap-3 rounded-xl">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold wrap-anywhere">{title}</span>
                    <span className="block truncate text-sm text-muted">{url}</span>
                  </span>
                  <ExternalLink size={20} aria-hidden className="shrink-0 text-muted" />
                </a>
              </li>
            ))}
          </Rows>
        )}
      </Section>
      <Section title="Cores do projeto">
        <div className="card grid gap-3">
          {palette.length > 0 && (
            <ul className="flex flex-wrap gap-3">
              {palette.map((color, i) => (
                <li key={i} className="flex items-center gap-1 rounded-2xl bg-page p-1.5">
                  <input
                    type="color"
                    // Só grava quando a pessoa termina de escolher: o seletor avisa a cada movimento.
                    defaultValue={color}
                    onBlur={({ target }) => target.value !== color && change({ palette: palette.with(i, target.value) })}
                    aria-label={`Cor ${i + 1}`}
                    className="size-11 cursor-pointer rounded-xl border-0 bg-transparent p-0"
                  />
                  <button type="button" onClick={() => copy(color)} aria-label={`Copiar ${color}`} title="Copiar" className="min-h-11 rounded-xl px-2 font-mono text-sm">
                    {color}
                  </button>
                  <button type="button" onClick={() => change({ palette: palette.toSpliced(i, 1) })} aria-label={`Tirar ${color}`} title="Tirar" className="grid size-11 place-items-center rounded-full text-muted hover:bg-raised hover:text-ink">
                    <X size={18} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p role="status" className="text-sm text-muted empty:hidden">
            {copied}
          </p>
          <button type="button" onClick={() => change({ palette: [...palette, '#5b8def'] })} className="button button-quiet -ml-3 justify-self-start">
            <Plus size={20} aria-hidden />
            Adicionar cor
          </button>
        </div>
      </Section>
      <DialogAttachments parentId={project.id} />
    </>
  )
}
