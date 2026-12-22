import { expect, test } from 'vitest'
import { highlight } from './highlight.ts'

const types = (code: string, language: string) => highlight(code, language).filter(({ type }) => type !== 'plain').map(({ type, text }) => `${type} ${text}`)

test('colore cada linguagem com o comentário dela', () => {
  expect(types('local x = 10 -- "vida"', 'luau')).toEqual(['keyword local', 'number 10', 'comment -- "vida"'])
  expect(types("def f(): # oi\n  return 'a'", 'python')).toEqual(['keyword def', 'comment # oi', 'keyword return', "text 'a'"])
  expect(types('const u = "http://a" // fim', 'js')).toEqual(['keyword const', 'text "http://a"', 'comment // fim'])
})

test('nenhum pedaço do código se perde', () => {
  const code = 'if "aberto\n\t--[[ sem fim\n end 0x1F `a'
  for (const language of ['lua', 'js', 'python', ''])
    expect(highlight(code, language).map(({ text }) => text).join('')).toBe(code)
})
