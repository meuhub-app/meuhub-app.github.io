import { Fragment, type ReactNode } from 'react'
import { Code } from './Code.tsx'
import { parseMarkdown, type Inline } from './markdown.ts'

interface MarkdownProps {
  text: string
  /** Mostra um link `[[nota]]`. */
  note?: (title: string) => ReactNode
  /** Marca a caixa da linha. Sem ela, as caixas ficam só para leitura. */
  onCheck?: (line: number) => void
}

export function Markdown({ text, note, onCheck }: MarkdownProps) {
  const show = (parts: Inline[]): ReactNode =>
    parts.map((part, i) => {
      if (typeof part === 'string') return <Fragment key={i}>{part}</Fragment>
      if (part.type === 'bold') return <strong key={i}>{show(part.children)}</strong>
      if (part.type === 'italic') return <em key={i}>{show(part.children)}</em>
      if (part.type === 'strike') return <s key={i}>{show(part.children)}</s>
      if (part.type === 'code') return <code key={i} className="rounded-md bg-raised px-1.5 py-0.5 font-mono text-[0.9em]">{part.text}</code>
      if (part.type === 'note') return <Fragment key={i}>{note?.(part.title) ?? part.title}</Fragment>
      return (
        <a key={i} href={part.href} target="_blank" rel="noreferrer" className="text-accent underline">
          {part.text}
        </a>
      )
    })

  return (
    <div className="grid gap-4 leading-relaxed wrap-anywhere">
      {parseMarkdown(text).map((block, i) => {
        if (block.type === 'heading') {
          // O título da nota é o h1 da tela.
          const Tag = `h${block.level + 1}` as 'h2'
          return <Tag key={i} className={`mt-2 leading-snug font-bold tracking-[-0.02em] ${['text-2xl', 'text-xl', 'text-lg'][block.level - 1]}`}>{show(block.children)}</Tag>
        }
        if (block.type === 'paragraph') return <p key={i} className="whitespace-pre-line">{show(block.children)}</p>
        if (block.type === 'quote') return <blockquote key={i} className="rounded-2xl bg-soft px-4 py-3 whitespace-pre-line">{show(block.children)}</blockquote>
        if (block.type === 'rule') return <hr key={i} className="border-line" />
        if (block.type === 'code') return <Code key={i} code={block.text} language={block.language} />
        if (block.type === 'table') {
          return (
            <div key={i} tabIndex={0} role="group" aria-label="Tabela" className="overflow-x-auto rounded-2xl">
              <table className="w-full border-collapse text-left [&_td]:border [&_td]:border-line [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-line [&_th]:bg-page [&_th]:px-3 [&_th]:py-2">
                <thead>
                  <tr>{block.head.map((cell, j) => <th key={j}>{show(cell)}</th>)}</tr>
                </thead>
                <tbody>
                  {block.rows.map((row, j) => <tr key={j}>{row.map((cell, k) => <td key={k}>{show(cell)}</td>)}</tr>)}
                </tbody>
              </table>
            </div>
          )
        }
        const List = block.ordered ? 'ol' : 'ul'
        return (
          <List key={i} className={`grid gap-1 pl-5 ${block.ordered ? 'list-decimal' : 'list-disc'}`}>
            {block.items.map(({ depth, line, done, children }) => (
              <li key={line} style={{ marginLeft: `${depth * 1.25}rem` }} className={done === null ? '' : '-ml-5 list-none'}>
                {done === null ? (
                  show(children)
                ) : (
                  <label className="flex min-h-11 items-center gap-3">
                    <input type="checkbox" className="check" checked={done} disabled={!onCheck} onChange={() => onCheck?.(line)} />
                    <span className={done ? 'text-muted line-through' : ''}>{show(children)}</span>
                  </label>
                )}
              </li>
            ))}
          </List>
        )
      })}
    </div>
  )
}
