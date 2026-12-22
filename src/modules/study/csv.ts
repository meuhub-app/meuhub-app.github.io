export interface CsvCards {
  cards: { front: string; back: string }[]
  /** Linhas sem frente ou sem verso. */
  skipped: number
}

export const MAX_CARDS = 5000

/** Lê "frente;verso" de uma planilha. Aceita ponto e vírgula, vírgula ou tabulação, com ou sem aspas. */
export function readCsv(text: string): CsvCards {
  const clean = text.replace(/^\uFEFF/, '')
  const separator = guessSeparator(clean)
  const rows = parse(clean, separator).filter((row) => row.some((cell) => cell.trim()))
  if (rows.length > 0 && /^(frente|pergunta|front|question)$/i.test(rows[0][0].trim())) rows.shift()
  const cards = rows.map(([front = '', back = '']) => ({ front: front.trim(), back: back.trim() })).filter(({ front, back }) => front && back)
  return { cards: cards.slice(0, MAX_CARDS), skipped: rows.length - Math.min(cards.length, MAX_CARDS) }
}

/** Olha a primeira linha, fora das aspas. A vírgula fica por último: ela também aparece em textos e números. */
function guessSeparator(text: string) {
  const firstLine = (text.split(/\r?\n/).find((line) => line.trim()) ?? '').replace(/"[^"]*"/g, '')
  return ['\t', ';', ','].find((mark) => firstLine.includes(mark)) ?? ';'
}

function parse(text: string, separator: string) {
  const rows: string[][] = [[]]
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const letter = text[i]
    if (quoted) {
      if (letter !== '"') cell += letter
      else if (text[i + 1] === '"') {
        cell += '"'
        i++
      } else quoted = false
    } else if (letter === '"' && !cell.trim()) {
      cell = ''
      quoted = true
    } else if (letter === separator) {
      rows.at(-1)!.push(cell)
      cell = ''
    } else if (letter === '\n') {
      rows.at(-1)!.push(cell)
      cell = ''
      rows.push([])
    } else if (letter !== '\r') cell += letter
  }
  rows.at(-1)!.push(cell)
  return rows
}

/** O Excel em português costuma salvar CSV em um formato antigo de letras, e não em UTF-8. */
export function decode(bytes: ArrayBuffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('windows-1252').decode(bytes)
  }
}
