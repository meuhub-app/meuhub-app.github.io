export interface Token {
  type: 'comment' | 'text' | 'number' | 'keyword' | 'plain'
  text: string
}

const words =
  'and as async await bool break case catch char class const continue def default del do double elif else elseif end enum except export extends false finally float for from function global if implements import in int interface is lambda let local long new nil None not null or pass private public raise repeat return self static string struct super switch then this throw true True False try type typeof undefined until using var void while with yield'
const patterns = {
  // Lua e SQL comentam com "--"; Python com "#"; o resto com "//".
  dashes: /--\[\[[\s\S]*?(?:\]\]|$)|--.*/,
  hash: /#.*/,
  slashes: /\/\*[\s\S]*?(?:\*\/|$)|\/\/.*/,
}

function commentOf(language: string) {
  if (/^(lua|luau|roblox|sql)$/i.test(language)) return patterns.dashes
  if (/^(py|python|sh|bash|powershell|ps1|yaml|yml|rb)$/i.test(language)) return patterns.hash
  return patterns.slashes
}

/** Separa o código em pedaços para colorir. Juntar os textos devolve sempre o código original. */
export function highlight(code: string, language: string): Token[] {
  const strings = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/
  const pattern = new RegExp(
    `(${commentOf(language).source})|(${strings.source})|(\\b\\d[\\d_.a-fx]*\\b)|(\\b(?:${words.replaceAll(' ', '|')})\\b)`,
    'g',
  )
  const tokens: Token[] = []
  let at = 0
  for (const match of code.matchAll(pattern)) {
    if (match.index > at) tokens.push({ type: 'plain', text: code.slice(at, match.index) })
    const type = match[1] ? 'comment' : match[2] ? 'text' : match[3] ? 'number' : 'keyword'
    tokens.push({ type, text: match[0] })
    at = match.index + match[0].length
  }
  if (at < code.length) tokens.push({ type: 'plain', text: code.slice(at) })
  return tokens
}
