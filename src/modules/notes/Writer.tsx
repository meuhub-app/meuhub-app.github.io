import { Bold, Code2, Heading2, Link2, List, ListChecks, Table2 } from '../../shared/icons.tsx'
import { useRef, useState, type KeyboardEvent } from 'react'
import { plain } from '../../shared/text.ts'
import { linkName } from './notes.ts'

interface WriterProps {
  content: string
  /** Títulos das outras notas, para sugerir depois de `[[`. */
  titles: string[]
  onChange: (text: string) => void
}

const marker = /^(\s*)([-*+] \[[ xX]\] |[-*+] |(\d+)([.)]) )/

const tools = {
  title: { label: 'Título', icon: Heading2 },
  bold: { label: 'Negrito', icon: Bold },
  list: { label: 'Lista', icon: List },
  checks: { label: 'Caixas de marcar', icon: ListChecks },
  table: { label: 'Tabela', icon: Table2 },
  code: { label: 'Código', icon: Code2 },
  link: { label: 'Link para outra nota', icon: Link2 },
}
type Tool = keyof typeof tools

/** Campo de texto comum, com botões que escrevem os sinais de formatação. */
export function Writer({ content, titles, onChange }: WriterProps) {
  const area = useRef<HTMLTextAreaElement>(null)
  const [linking, setLinking] = useState<string>()
  const found = linking === undefined ? [] : titles.map(linkName).filter((title) => title && plain(title).includes(plain(linking))).slice(0, 5)

  /** Troca um trecho como se fosse digitado: assim, o Ctrl+Z do navegador continua funcionando. */
  function replace(from: number, to: number, text: string, caret = from + text.length) {
    const element = area.current!
    element.focus()
    element.setSelectionRange(from, to)
    if (!document.execCommand('insertText', false, text)) {
      element.setRangeText(text, from, to, 'end')
      onChange(element.value)
    }
    element.setSelectionRange(caret, caret)
    look()
  }

  function wrap(sign: string) {
    const { selectionStart: from, selectionEnd: to, value } = area.current!
    const text = value.slice(from, to)
    replace(from, to, `${sign}${text}${sign}`, from + sign.length + text.length + (text ? sign.length : 0))
  }

  /** Põe o sinal no começo da linha, ou tira, se já estiver lá. */
  function prefix(sign: string) {
    const { selectionStart, value } = area.current!
    const start = value.lastIndexOf('\n', selectionStart - 1) + 1
    const has = value.startsWith(sign, start)
    const caret = Math.max(start, selectionStart + (has ? -sign.length : sign.length))
    replace(start, start + (has ? sign.length : 0), has ? '' : sign, caret)
  }

  function insertBlock(text: string, offset: number) {
    const { selectionEnd: at, value } = area.current!
    const before = at === 0 || value[at - 1] === '\n' ? '' : '\n'
    replace(at, at, `${before}${text}\n`, at + before.length + offset)
  }

  function look() {
    const { selectionStart, value } = area.current!
    setLinking(value.slice(0, selectionStart).match(/\[\[([^[\]\n]*)$/)?.[1])
  }

  /** Enter continua a lista; em um item vazio, termina. */
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    const { selectionStart: at, selectionEnd, value } = area.current!
    const start = value.lastIndexOf('\n', at - 1) + 1
    const match = value.slice(start, at).match(marker)
    if (!match || at !== selectionEnd) return
    event.preventDefault()
    const [all, indent, sign, number, dot] = match
    if (all.length === at - start) return replace(start, at, '')
    replace(at, at, `\n${indent}${number ? `${Number(number) + 1}${dot} ` : sign.replace(/\[[xX]\]/, '[ ]')}`)
  }

  function pick(title: string) {
    const { selectionStart: at, value } = area.current!
    const from = at - linking!.length
    replace(from, value.startsWith(']]', at) ? at + 2 : at, `${title}]]`)
  }

  function use(tool: Tool) {
    if (tool === 'title') prefix('## ')
    if (tool === 'bold') wrap('**')
    if (tool === 'list') prefix('- ')
    if (tool === 'checks') prefix('- [ ] ')
    if (tool === 'table') insertBlock('| Coluna 1 | Coluna 2 |\n|---|---|\n|  |  |', 2)
    if (tool === 'code') insertBlock('```\n\n```', 4)
    if (tool === 'link') {
      const { selectionStart: from, selectionEnd: to, value } = area.current!
      const text = value.slice(from, to)
      replace(from, to, `[[${text}]]`, from + 2 + text.length)
    }
  }

  return (
    <>
      <div role="toolbar" aria-label="Formatação" className="sticky top-0 z-1 -mx-2 flex overflow-x-auto bg-surface px-2 py-1 [scrollbar-width:none]">
        {(Object.keys(tools) as Tool[]).map((id) => {
          const { label, icon: Icon } = tools[id]
          return (
          <button key={label} type="button" aria-label={label} title={label} onClick={() => use(id)} className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-raised hover:text-ink">
            <Icon size={20} aria-hidden />
          </button>
          )
        })}
      </div>
      {found.length > 0 && (
        <div role="group" aria-label="Notas para o link" className="tabs">
          {found.map((title) => (
            <button key={title} type="button" onClick={() => pick(title)} className="tab bg-raised">
              {title}
            </button>
          ))}
        </div>
      )}
      <textarea
        ref={area}
        aria-label="Texto da nota"
        placeholder="Escreva aqui. Tudo é salvo enquanto você digita."
        value={content}
        onChange={(event) => {
          onChange(event.target.value)
          look()
        }}
        onSelect={look}
        onKeyDown={onKeyDown}
        className="field field-sizing-content mt-2 min-h-[45dvh] resize-y py-3 leading-relaxed"
      />
    </>
  )
}
