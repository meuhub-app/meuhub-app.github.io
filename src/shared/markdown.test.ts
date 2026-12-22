import { expect, test } from 'vitest'
import { excerpt, parseInline, parseMarkdown, toggleCheck } from './markdown.ts'

test('títulos, parágrafos, citações e linhas', () => {
  expect(parseMarkdown('# Um\ntexto\nmesmo parágrafo\n\n### Três\n> cita\n---')).toEqual([
    { type: 'heading', level: 1, children: ['Um'] },
    { type: 'paragraph', children: ['texto\nmesmo parágrafo'] },
    { type: 'heading', level: 3, children: ['Três'] },
    { type: 'quote', children: ['cita'] },
    { type: 'rule' },
  ])
  expect(parseMarkdown('')).toEqual([])
  expect(parseMarkdown('#sem espaço')).toEqual([{ type: 'paragraph', children: ['#sem espaço'] }])
})

test('listas, caixas de marcar e a linha de cada uma', () => {
  const [bullets, numbers] = parseMarkdown('- [ ] fazer\n  - [x] feito\n- simples\n1. um')
  expect(bullets).toMatchObject({ type: 'list', ordered: false, items: [{ depth: 0, line: 0, done: false }, { depth: 1, line: 1, done: true }, { depth: 0, line: 2, done: null }] })
  expect(numbers).toMatchObject({ type: 'list', ordered: true, items: [{ line: 3 }] })
  expect(toggleCheck('a\n- [ ] b', 1)).toBe('a\n- [x] b')
  expect(toggleCheck('- [x] b [ ]', 0)).toBe('- [ ] b [ ]')
})

test('tabela e código; dentro do código nada é formatado', () => {
  expect(parseMarkdown('| a | b |\n|---|---|\n| 1 | **2** |\nfim')).toEqual([
    { type: 'table', head: [['a'], ['b']], rows: [[['1'], [{ type: 'bold', children: ['2'] }]]] },
    { type: 'paragraph', children: ['fim'] },
  ])
  expect(parseMarkdown('```luau\n# não é título\n```')).toEqual([{ type: 'code', language: 'luau', text: '# não é título' }])
  expect(parseMarkdown('```\naberto')).toEqual([{ type: 'code', language: '', text: 'aberto' }])
})

test('texto dentro da linha', () => {
  expect(parseInline('**a _b_** ~~c~~ `d*e*` [[Minha nota]]')).toEqual([
    { type: 'bold', children: ['a ', { type: 'italic', children: ['b'] }] },
    ' ',
    { type: 'strike', children: ['c'] },
    ' ',
    { type: 'code', text: 'd*e*' },
    ' ',
    { type: 'note', title: 'Minha nota' },
  ])
  expect(parseInline('nome_do_arquivo 2 * 3 * 4')).toEqual(['nome_do_arquivo 2 * 3 * 4'])
})

test('só endereços http viram link, e HTML continua sendo texto', () => {
  expect(parseInline('veja https://exemplo.com/a.')).toEqual(['veja ', { type: 'link', href: 'https://exemplo.com/a', text: 'https://exemplo.com/a' }, '.'])
  expect(parseInline('[x](javascript:alert(1))')).toEqual(['[x](javascript:alert(1))'])
  expect(parseMarkdown('<img src=x onerror=alert(1)>')).toEqual([{ type: 'paragraph', children: ['<img src=x onerror=alert(1)>'] }])
})

test('resumo para as listas', () => {
  expect(excerpt('# Aula\n- [ ] ler **isto**\n[[Outra]]')).toBe('Aula ler isto Outra')
})
