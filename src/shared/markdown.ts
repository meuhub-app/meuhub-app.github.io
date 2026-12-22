// Formatação simples em texto puro (Markdown): "# Título", "**negrito**", "- [ ] caixa".
// O resultado vira elementos do React, nunca HTML: nada digitado ou importado é executado.

export type Inline =
  | string
  | { type: 'bold'; children: Inline[] }
  | { type: 'italic'; children: Inline[] }
  | { type: 'strike'; children: Inline[] }
  | { type: 'code'; text: string }
  | { type: 'note'; title: string }
  | { type: 'link'; href: string; text: string }

export type Block =
  | { type: 'heading'; level: number; children: Inline[] }
  | { type: 'paragraph'; children: Inline[] }
  | { type: 'quote'; children: Inline[] }
  | { type: 'list'; ordered: boolean; items: { depth: number; line: number; done: boolean | null; children: Inline[] }[] }
  | { type: 'code'; language: string; text: string }
  | { type: 'table'; head: Inline[][]; rows: Inline[][][] }
  | { type: 'rule' }

const inline =
  /`([^`\n]+)`|\[\[([^[\]\n]+)\]\]|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>]*[^\s<>.,;:!?)\]])|\*\*(?=\S)(.+?)\*\*|~~(?=\S)(.+?)~~|(?<![\p{L}\d*_])([*_])(?=[^\s*_])(.+?)(?<=\S)\8(?![\p{L}\d*_])/u

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = []
  let rest = text
  for (let match = rest.match(inline); match; match = rest.match(inline)) {
    if (match.index) parts.push(rest.slice(0, match.index))
    const [all, code, note, label, href, url, bold, strike, , italic] = match
    if (code) parts.push({ type: 'code', text: code })
    else if (note) parts.push({ type: 'note', title: note.trim() })
    else if (href) parts.push({ type: 'link', href, text: label })
    else if (url) parts.push({ type: 'link', href: url, text: url })
    else if (bold) parts.push({ type: 'bold', children: parseInline(bold) })
    else if (strike) parts.push({ type: 'strike', children: parseInline(strike) })
    else parts.push({ type: 'italic', children: parseInline(italic) })
    rest = rest.slice(match.index! + all.length)
  }
  if (rest) parts.push(rest)
  return parts
}

const listLine = /^(\s*)(?:([-*+])|(\d{1,9})[.)])\s+(?:\[([ xX])\]\s+)?(.*)$/
const divider = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/
const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => parseInline(cell.trim()))

export function parseMarkdown(text: string): Block[] {
  const lines = text.replaceAll('\r\n', '\n').split('\n')
  const blocks: Block[] = []
  let paragraph: string[] = []
  const flush = () => {
    if (paragraph.length > 0) blocks.push({ type: 'paragraph', children: parseInline(paragraph.join('\n')) })
    paragraph = []
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const heading = line.match(/^(#{1,3})\s+(.+)$/)
    const item = line.match(listLine)
    const fence = line.match(/^```\s*(\S*)/)
    if (fence) {
      flush()
      const end = lines.findIndex((other, at) => at > i && other.startsWith('```'))
      const last = end === -1 ? lines.length : end
      blocks.push({ type: 'code', language: fence[1], text: lines.slice(i + 1, last).join('\n') })
      i = last
    } else if (heading) {
      flush()
      blocks.push({ type: 'heading', level: heading[1].length, children: parseInline(heading[2]) })
    } else if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      flush()
      blocks.push({ type: 'rule' })
    } else if (line.includes('|') && divider.test(lines[i + 1] ?? '') && lines[i + 1].includes('-')) {
      flush()
      const head = cells(line)
      const rows = []
      for (i += 2; i < lines.length && lines[i].includes('|'); i++) rows.push(cells(lines[i]))
      i--
      blocks.push({ type: 'table', head, rows })
    } else if (item) {
      flush()
      const [, indent, , number, mark, content] = item
      const ordered = number !== undefined
      const entry = { depth: Math.min(4, Math.floor(indent.length / 2)), line: i, done: mark === undefined ? null : mark !== ' ', children: parseInline(content) }
      const last = blocks.at(-1)
      const joins = last?.type === 'list' && last.ordered === ordered && last.items.at(-1)!.line === i - 1
      if (joins) last.items.push(entry)
      else blocks.push({ type: 'list', ordered, items: [entry] })
    } else if (/^>\s?/.test(line)) {
      flush()
      const last = blocks.at(-1)
      const children = parseInline(line.replace(/^>\s?/, ''))
      if (last?.type === 'quote' && lines[i - 1]?.startsWith('>')) last.children.push('\n', ...children)
      else blocks.push({ type: 'quote', children })
    } else if (line.trim()) paragraph.push(line)
    else flush()
  }
  flush()
  return blocks
}

/** Marca ou desmarca a caixa de uma linha. */
export function toggleCheck(text: string, line: number) {
  const lines = text.split('\n')
  lines[line] = lines[line].replace(/\[([ xX])\]/, (_, mark: string) => (mark === ' ' ? '[x]' : '[ ]'))
  return lines.join('\n')
}

/** Uma linha só, sem os sinais de formatação, para as listas. */
export function excerpt(text: string, length = 140) {
  return text
    .slice(0, length * 3)
    .replace(/```\S*|\[[ xX]\]|[#>*`~|]+|\[\[|\]\]|^\s*[-+]\s|-{3,}/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, length)
}
