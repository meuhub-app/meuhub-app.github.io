import { expect, test } from 'vitest'
import { calculate } from './calculate.ts'
import { countText } from './countText.ts'
import { errorCorrection, formatBits, MAX_BYTES, qrCode, versionBits } from './qr.ts'
import { makeGroups, makePassword, randomInt, shuffle } from './random.ts'
import { convert } from './units.ts'

test('calculadora: ordem das contas, vírgula, potência e parênteses', () => {
  const cases: [string, number][] = [
    ['2+3×4', 14],
    ['(2+3)*4', 20],
    ['1.234,5+0,5', 1235],
    ['0,1+0,2', 0.3],
    ['2^3^2', 512],
    ['-2^2', -4],
    ['2^-1', 0.5],
    ['10÷4', 2.5],
    ['2(3+4)', 14],
    ['5!', 120],
    ['(1+2', 3],
    ['200+10%', 220],
    ['200-10%', 180],
    ['200×10%', 20],
    ['ans*2', 84],
  ]
  for (const [text, value] of cases) expect(calculate(text, { last: 42 }), text).toBe(value)
})

test('calculadora: funções em graus e em radianos', () => {
  expect(calculate('sen(30)')).toBe(0.5)
  expect(calculate('cos(90)')).toBe(0)
  expect(calculate('sen(π÷2)', { degrees: false })).toBe(1)
  expect(calculate('asen(1)')).toBe(90)
  expect(calculate('√(16)+log(1000)+ln(e)')).toBe(8)
  expect(calculate('2π')).toBeCloseTo(6.283185307, 8)
})

test('calculadora: conta errada explica o motivo', () => {
  expect(() => calculate('1÷0')).toThrow('dividir por zero')
  expect(() => calculate('2+')).toThrow('não terminou')
  expect(() => calculate('2+)')).toThrow('Confira')
  expect(() => calculate('raiz(-1)')).toThrow('raiz')
  expect(() => calculate('tan(90)')).toThrow('tangente')
  expect(() => calculate('alert(1)')).toThrow('Confira')
  expect(() => calculate('')).toThrow('Escreva')
})

test('conversor', () => {
  expect(convert(1, 'length', 'mi', 'km')).toBe(1.609344)
  expect(convert(100, 'temperature', 'c', 'f')).toBe(212)
  expect(convert(0, 'temperature', 'k', 'c')).toBe(-273.15)
  expect(convert(36, 'speed', 'kmh', 'ms')).toBe(10)
  expect(convert(1, 'data', 'gib', 'mib')).toBe(1024)
})

test('contador de palavras', () => {
  expect(countText('Olá, mundo! Guarda-chuva custa 12,50.\n\nFim 👩‍🚀')).toEqual({ words: 6, characters: 44, noSpaces: 37, sentences: 3, paragraphs: 2, minutes: 1 })
  expect(countText('')).toMatchObject({ words: 0, characters: 0, sentences: 0, paragraphs: 0, minutes: 0 })
})

test('sorteios: sempre dentro do limite, sem repetir nem perder ninguém', () => {
  const rolls = Array.from({ length: 3000 }, () => randomInt(6))
  expect([...new Set(rolls)].toSorted()).toEqual([0, 1, 2, 3, 4, 5])
  expect(shuffle([1, 2, 3, 4]).toSorted()).toEqual([1, 2, 3, 4])
  const groups = makeGroups(['a', 'b', 'c', 'd', 'e'], 2)
  expect(groups.map(({ length }) => length)).toEqual([3, 2])
  expect(groups.flat().toSorted()).toEqual(['a', 'b', 'c', 'd', 'e'])
  expect(makeGroups(['a'], 5)).toEqual([['a']])
})

test('senha com todos os tipos pedidos e o tamanho certo', () => {
  for (let i = 0; i < 50; i++) {
    const { password } = makePassword(8, ['lower', 'upper', 'digits', 'symbols'], true)
    expect(password).toMatch(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w]|.*_).{8}$/)
    expect(password).not.toMatch(/[lI1O0o]/)
  }
  expect(makePassword(20, ['digits'], false)).toMatchObject({ password: expect.stringMatching(/^\d{20}$/), bits: 66 })
})

test('QR code: valores conhecidos da norma', () => {
  // "HELLO WORLD" 1-M, exemplo clássico.
  expect(errorCorrection([32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17], 10)).toEqual([196, 35, 39, 119, 235, 215, 231, 226, 93, 23])
  expect(formatBits(0).toString(2)).toBe('101010000010010')
  expect(formatBits(5).toString(2)).toBe('100000011001110')
  expect(versionBits(7).toString(2).padStart(18, '0')).toBe('000111110010010100')
})

test('QR code: lendo de volta sai o mesmo texto', () => {
  for (const text of ['a', 'https://meuhub-app.github.io/', 'ação ✅ '.repeat(20), 'x'.repeat(400)]) expect(read(qrCode(text)!), text.slice(0, 20)).toBe(text)
  expect(qrCode('x'.repeat(MAX_BYTES))).not.toBeNull()
  expect(qrCode('x'.repeat(MAX_BYTES + 1))).toBeNull()
})

/** Leitor simples, escrito a partir da norma, só para conferir o que foi gerado. */
function read(cells: boolean[][]) {
  const size = cells.length
  const version = (size - 17) / 4
  const format = [0, 1, 2, 3, 4, 5, 7, 8].map((y) => cells[y][8])
  const mask = [0, 1, 2, 3, 4, 5, 6, 7].find((id) => format.every((dark, i) => dark === (((formatBits(id) >>> i) & 1) === 1)))!
  const flip = [
    (r: number, c: number) => (r + c) % 2 === 0,
    (r: number) => r % 2 === 0,
    (_: number, c: number) => c % 3 === 0,
    (r: number, c: number) => (r + c) % 3 === 0,
    (r: number, c: number) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r: number, c: number) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r: number, c: number) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r: number, c: number) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ][mask]
  // Posições dos quadradinhos de alinhamento, da tabela da norma.
  const table: Record<number, number[]> = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50], 11: [6, 30, 54], 12: [6, 32, 58], 13: [6, 34, 62], 14: [6, 26, 46, 66], 15: [6, 26, 48, 70], 16: [6, 26, 50, 74] }
  const blocks: Record<number, [number, number, number]> = { 1: [1, 16, 0], 2: [1, 28, 0], 3: [1, 44, 0], 9: [3, 36, 2], 10: [4, 43, 1], 11: [1, 50, 4], 15: [5, 41, 5] }
  const reserved = (r: number, c: number) => {
    if ((r < 9 && c < 9) || (r < 9 && c >= size - 8) || (r >= size - 8 && c < 9) || r === 6 || c === 6) return true
    if (version >= 7 && ((r < 6 && c >= size - 11) || (c < 6 && r >= size - 11))) return true
    return table[version].some((a) => table[version].some((b) => Math.abs(r - a) <= 2 && Math.abs(c - b) <= 2 && !((a === 6 && b === 6) || (a === 6 && b === size - 7) || (a === size - 7 && b === 6))))
  }
  const bits: number[] = []
  let up = true
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right--
    for (let i = 0; i < size; i++) {
      const r = up ? size - 1 - i : i
      for (const c of [right, right - 1]) if (!reserved(r, c)) bits.push(Number(cells[r][c] !== flip(r, c)))
    }
    up = !up
  }
  const bytes = Array.from({ length: Math.floor(bits.length / 8) }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2))
  const [first, length, long] = blocks[version]
  const sizes = [...Array<number>(first).fill(length), ...Array<number>(long).fill(length + 1)]
  const parts: number[][] = sizes.map(() => [])
  let at = 0
  for (let i = 0; i <= length; i++) sizes.forEach((max, b) => i < max && parts[b].push(bytes[at++]))
  const data = parts.flat().map((byte) => byte.toString(2).padStart(8, '0')).join('')
  expect(data.slice(0, 4)).toBe('0100')
  const lengthBits = version < 10 ? 8 : 16
  const amount = parseInt(data.slice(4, 4 + lengthBits), 2)
  const content = Array.from({ length: amount }, (_, i) => parseInt(data.slice(4 + lengthBits + i * 8, 12 + lengthBits + i * 8), 2))
  return new TextDecoder().decode(new Uint8Array(content))
}
